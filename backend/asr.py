"""Local ASR client: normalize audio → Colab endpoint or Hugging Face Inference."""

from __future__ import annotations

import os
import subprocess
import tempfile
import time
import wave
from pathlib import Path
from typing import BinaryIO

import httpx
import imageio_ffmpeg

SUPPORTED_SUFFIXES = {".wav", ".mp3", ".webm", ".m4a", ".ogg", ".flac", ".mpeg", ".mpga"}
DEFAULT_HF_MODEL = "SaarAI/Amharic-ASR-v3"


class AsrUnavailableError(Exception):
    """Remote ASR endpoint missing, unreachable, or timed out."""


class AsrError(Exception):
    """ASR request failed with a non-availability reason."""


def _hf_token() -> str:
    return (
        os.getenv("HF_TOKEN", "").strip()
        or os.getenv("HUGGING_FACE_HUB_TOKEN", "").strip()
    )


def _hf_model() -> str:
    return os.getenv("HF_ASR_MODEL", "").strip() or DEFAULT_HF_MODEL


def asr_configured() -> bool:
    """True when Colab tunnel or Hugging Face token is available."""
    return bool(os.getenv("ASR_ENDPOINT_URL", "").strip()) or bool(_hf_token())


def _ffmpeg_bin() -> str:
    return imageio_ffmpeg.get_ffmpeg_exe()


def _wav_duration_sec(path: Path) -> float:
    with wave.open(str(path), "rb") as wf:
        frames = wf.getnframes()
        rate = wf.getframerate() or 1
        return frames / float(rate)


def normalize_to_16k_mono_wav(src_path: Path, dest_path: Path) -> None:
    """Convert any supported upload to 16 kHz mono PCM WAV via bundled ffmpeg."""
    cmd = [
        _ffmpeg_bin(),
        "-y",
        "-i",
        str(src_path),
        "-ac",
        "1",
        "-ar",
        "16000",
        "-c:a",
        "pcm_s16le",
        str(dest_path),
    ]
    try:
        subprocess.run(
            cmd,
            check=True,
            capture_output=True,
            text=True,
        )
    except subprocess.CalledProcessError as exc:
        err = (exc.stderr or exc.stdout or str(exc)).strip()
        raise AsrError(f"ffmpeg conversion failed: {err[:500]}") from exc


def _parse_hf_text(payload: object) -> str:
    if isinstance(payload, dict):
        if payload.get("error"):
            raise AsrUnavailableError(str(payload.get("error")))
        text = payload.get("text") or payload.get("generated_text") or ""
        return str(text).strip()
    if isinstance(payload, list) and payload:
        first = payload[0]
        if isinstance(first, dict):
            return str(first.get("text") or first.get("generated_text") or "").strip()
        return str(first).strip()
    return str(payload or "").strip()


async def _transcribe_hf(wav_path: Path, lang: str, timeout_sec: float) -> dict:
    token = _hf_token()
    if not token:
        raise AsrUnavailableError(
            "No ASR configured. Set HF_TOKEN or ASR_ENDPOINT_URL."
        )

    model = _hf_model()
    # Prefer the current HF router; fall back to legacy inference host.
    urls = [
        f"https://router.huggingface.co/hf-inference/models/{model}",
        f"https://api-inference.huggingface.co/models/{model}",
    ]
    wav_bytes = wav_path.read_bytes()
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "audio/wav",
        "Accept": "application/json",
    }

    last_err = "HF Inference failed"
    t0 = time.perf_counter()
    async with httpx.AsyncClient(timeout=timeout_sec) as client:
        for url in urls:
            try:
                response = await client.post(url, content=wav_bytes, headers=headers)
            except httpx.TimeoutException as exc:
                last_err = f"HF Inference timed out after {timeout_sec:.0f}s"
                raise AsrUnavailableError(last_err) from exc
            except httpx.HTTPError as exc:
                last_err = f"HF Inference unreachable: {exc}"
                continue

            # Model loading cold start
            if response.status_code == 503:
                detail = response.text[:300]
                last_err = f"HF model loading, retry shortly: {detail}"
                # one short retry
                await _async_sleep(8)
                response = await client.post(url, content=wav_bytes, headers=headers)

            if response.status_code >= 400:
                last_err = f"HF Inference {response.status_code}: {response.text[:300]}"
                continue

            try:
                payload = response.json()
            except Exception as exc:  # noqa: BLE001
                last_err = f"HF Inference returned non-JSON: {response.text[:200]}"
                raise AsrError(last_err) from exc

            transcript = _parse_hf_text(payload)
            return {
                "transcript": transcript,
                "language": lang or "amh",
                "latency_sec": round(time.perf_counter() - t0, 3),
                "model_id": model,
                "provider": "huggingface_inference",
            }

    raise AsrUnavailableError(last_err)


async def _async_sleep(sec: float) -> None:
    import asyncio

    await asyncio.sleep(sec)


async def _transcribe_endpoint(
    wav_path: Path,
    lang: str,
    endpoint: str,
    timeout_sec: float,
) -> dict:
    url = f"{endpoint}/transcribe"
    try:
        async with httpx.AsyncClient(timeout=timeout_sec) as client:
            with wav_path.open("rb") as audio_f:
                response = await client.post(
                    url,
                    files={"file": ("audio.wav", audio_f, "audio/wav")},
                    data={"lang": lang or "amh_Ethi"},
                )
    except httpx.TimeoutException as exc:
        raise AsrUnavailableError(
            f"ASR endpoint timed out after {timeout_sec:.0f}s ({endpoint})."
        ) from exc
    except httpx.HTTPError as exc:
        raise AsrUnavailableError(
            f"ASR endpoint unreachable ({endpoint}): {exc}"
        ) from exc

    if response.status_code >= 500:
        raise AsrUnavailableError(
            f"ASR endpoint error {response.status_code}: {response.text[:300]}"
        )
    if response.status_code >= 400:
        raise AsrError(
            f"ASR rejected audio ({response.status_code}): {response.text[:300]}"
        )

    payload = response.json()
    transcript = str(payload.get("transcript", "") or "").strip()
    return {
        "transcript": transcript,
        "language": payload.get("language") or lang or "amh_Ethi",
        "latency_sec": float(payload.get("latency_sec") or 0.0),
        "model_id": payload.get("model_card")
        or payload.get("model_id")
        or DEFAULT_HF_MODEL,
        "provider": "asr_endpoint",
    }


async def transcribe_upload(
    file_obj: BinaryIO,
    filename: str,
    lang: str = "amh_Ethi",
) -> dict:
    """
    Normalize uploaded audio and transcribe via ASR_ENDPOINT_URL or HF Inference.

    Returns: { transcript, language, latency_sec, model_id, duration_sec, provider }
    """
    endpoint = os.getenv("ASR_ENDPOINT_URL", "").strip().rstrip("/")
    if not endpoint and not _hf_token():
        raise AsrUnavailableError(
            "No ASR configured. Set HF_TOKEN (Hugging Face) or ASR_ENDPOINT_URL (Colab)."
        )

    suffix = Path(filename or "audio.webm").suffix.lower() or ".webm"
    if suffix not in SUPPORTED_SUFFIXES:
        raise AsrError(f"Unsupported audio format: {suffix}")

    timeout_sec = float(os.getenv("ASR_TIMEOUT_SEC", "180"))
    raw_path: Path | None = None
    wav_path: Path | None = None

    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as raw_tmp:
            raw_tmp.write(file_obj.read())
            raw_path = Path(raw_tmp.name)

        if raw_path.stat().st_size == 0:
            raise AsrError("Empty audio upload")

        with tempfile.NamedTemporaryFile(delete=False, suffix=".wav") as wav_tmp:
            wav_path = Path(wav_tmp.name)

        normalize_to_16k_mono_wav(raw_path, wav_path)
        duration_sec = _wav_duration_sec(wav_path)

        if endpoint:
            result = await _transcribe_endpoint(wav_path, lang, endpoint, timeout_sec)
        else:
            result = await _transcribe_hf(wav_path, lang, timeout_sec)

        result["duration_sec"] = round(duration_sec, 3)
        return result
    finally:
        if raw_path is not None and raw_path.exists():
            raw_path.unlink(missing_ok=True)
        if wav_path is not None and wav_path.exists():
            wav_path.unlink(missing_ok=True)
