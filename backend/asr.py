"""Local ASR client: normalize audio → remote FieldVoice ASR endpoint."""

from __future__ import annotations

import os
import subprocess
import tempfile
import wave
from pathlib import Path
from typing import BinaryIO

import httpx
import imageio_ffmpeg

SUPPORTED_SUFFIXES = {".wav", ".mp3", ".webm", ".m4a", ".ogg", ".flac", ".mpeg", ".mpga"}


class AsrUnavailableError(Exception):
    """Remote ASR endpoint missing, unreachable, or timed out."""


class AsrError(Exception):
    """ASR request failed with a non-availability reason."""


def asr_configured() -> bool:
    return bool(os.getenv("ASR_ENDPOINT_URL", "").strip())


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


async def transcribe_upload(
    file_obj: BinaryIO,
    filename: str,
    lang: str = "amh_Ethi",
) -> dict:
    """
    Normalize uploaded audio and POST to ASR_ENDPOINT_URL/transcribe.

    Returns: { transcript, language, latency_sec, model_id, duration_sec }
    Raises AsrUnavailableError (503) or AsrError (400/502).
    """
    endpoint = os.getenv("ASR_ENDPOINT_URL", "").strip().rstrip("/")
    if not endpoint:
        raise AsrUnavailableError(
            "ASR_ENDPOINT_URL is not configured. Paste the transcript manually or start the Colab ASR tunnel."
        )

    suffix = Path(filename or "audio.webm").suffix.lower() or ".webm"
    if suffix not in SUPPORTED_SUFFIXES:
        raise AsrError(f"Unsupported audio format: {suffix}")

    timeout_sec = float(os.getenv("ASR_TIMEOUT_SEC", "120"))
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
            or "SaarAI/Amharic-ASR-v3",
            "duration_sec": round(duration_sec, 3),
        }
    finally:
        if raw_path is not None and raw_path.exists():
            raw_path.unlink(missing_ok=True)
        if wav_path is not None and wav_path.exists():
            wav_path.unlink(missing_ok=True)
