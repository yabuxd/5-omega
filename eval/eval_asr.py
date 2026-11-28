"""
Stream unseen WAXAL Amharic clips and score WER/CER against a live ASR endpoint.

Requires:
  pip install datasets jiwer soundfile httpx
  ASR_ENDPOINT_URL pointing at asr_service (Colab tunnel)

Never fabricates metrics — if the endpoint is down, the script exits without scores.
"""

from __future__ import annotations

import io
import os
import re
import sys
import wave
from pathlib import Path

import httpx

try:
    from datasets import load_dataset
    from jiwer import cer, wer
except ImportError:
    print(
        "Install eval extras first: pip install datasets jiwer soundfile",
        file=sys.stderr,
    )
    raise SystemExit(2)


def normalize_text(text: str) -> str:
    """Documented normalization for Amharic ASR scoring."""
    t = (text or "").strip().lower()
    t = re.sub(r"[^\w\s\u1200-\u137F]", " ", t, flags=re.UNICODE)
    t = re.sub(r"\s+", " ", t).strip()
    return t


def pcm16_mono_wav_bytes(array, sample_rate: int) -> bytes:
    import numpy as np

    audio = np.asarray(array)
    if audio.ndim > 1:
        audio = audio.mean(axis=-1)
    if audio.dtype != np.int16:
        # datasets often float32 [-1, 1]
        peak = float(max(abs(audio.min()), abs(audio.max()), 1e-9))
        if peak <= 1.5:
            audio = (audio / peak * 32767.0).astype("int16")
        else:
            audio = audio.astype("int16")
    buf = io.BytesIO()
    with wave.open(buf, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(int(sample_rate))
        wf.writeframes(audio.tobytes())
    return buf.getvalue()


def transcribe_remote(endpoint: str, wav_bytes: bytes, lang: str = "amh_Ethi") -> str:
    url = endpoint.rstrip("/") + "/transcribe"
    with httpx.Client(timeout=120.0) as client:
        resp = client.post(
            url,
            files={"file": ("clip.wav", wav_bytes, "audio/wav")},
            data={"lang": lang},
        )
        resp.raise_for_status()
        return str(resp.json().get("transcript", "") or "")


def main() -> int:
    endpoint = os.getenv("ASR_ENDPOINT_URL", "").strip()
    if not endpoint:
        print("ASR_ENDPOINT_URL is not set; skipping live WAXAL ASR eval.", file=sys.stderr)
        return 2

    n = int(os.getenv("WAXAL_N", "25"))
    config = os.getenv("WAXAL_CONFIG", "amh_asr_v2")
    print(f"Streaming up to {n} clips from google/WaxalNLP ({config})…")

    ds = load_dataset("google/WaxalNLP", config, split="test", streaming=True)
    refs: list[str] = []
    hyps: list[str] = []

    for i, row in enumerate(ds):
        if i >= n:
            break
        audio = row.get("audio") or {}
        ref = row.get("transcription") or row.get("text") or row.get("sentence") or ""
        if not ref or not audio:
            continue
        try:
            wav = pcm16_mono_wav_bytes(audio["array"], audio["sampling_rate"])
            hyp = transcribe_remote(endpoint, wav)
        except Exception as exc:  # noqa: BLE001
            print(f"clip {i}: failed ({exc})", file=sys.stderr)
            continue
        refs.append(normalize_text(ref))
        hyps.append(normalize_text(hyp))
        print(f"[{len(refs)}] ref={refs[-1][:60]} | hyp={hyps[-1][:60]}")

    if not refs:
        print("No successful transcripts; no metrics written.", file=sys.stderr)
        return 1

    scores = {
        "dataset": f"google/WaxalNLP:{config}",
        "n": len(refs),
        "wer": round(wer(refs, hyps), 4),
        "cer": round(cer(refs, hyps), 4),
        "normalization": "lower; strip non-Ethiopic/Latin punctuation; collapse whitespace",
        "model": "SaarAI/Amharic-ASR-v3 via ASR_ENDPOINT_URL",
    }
    out = Path(__file__).resolve().parent / "results"
    out.mkdir(exist_ok=True)
    path = out / "waxal_asr_scores.json"
    path.write_text(__import__("json").dumps(scores, indent=2), encoding="utf-8")
    print(__import__("json").dumps(scores, indent=2))
    print(f"Wrote {path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
