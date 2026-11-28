"""
Self-hosted Amharic ASR FastAPI for FieldVoice.

Model: SaarAI/Amharic-ASR-v3 (CC-BY-4.0) — Amharic CTC (+ KenLM when available).
Run on Google Colab (GPU) or any CUDA host — not on the lean laptop backend.

  pip install -r requirements.txt
  uvicorn app:app --host 0.0.0.0 --port 7860

Expose with cloudflared/ngrok and set ASR_ENDPOINT_URL on the laptop.
Audio: preferably 16 kHz mono WAV; keep clips under ~40 seconds.
"""

from __future__ import annotations

import tempfile
import time
from pathlib import Path
from typing import Any, Optional

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

MODEL_ID = "SaarAI/Amharic-ASR-v3"
DEFAULT_LANG = "amh"

app = FastAPI(title="FieldVoice ASR", version="0.2.1")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

_pipeline = None
_decode_mode = "unknown"


def get_pipeline():
    """Prefer LM decoding; fall back to greedy CTC if kenlm/pyctcdecode missing."""
    global _pipeline, _decode_mode
    if _pipeline is not None:
        return _pipeline

    import torch
    from transformers import pipeline

    device = 0 if torch.cuda.is_available() else -1

    try:
        _pipeline = pipeline(
            "automatic-speech-recognition",
            model=MODEL_ID,
            device=device,
        )
        _decode_mode = "lm_or_default"
        return _pipeline
    except Exception as first_err:  # noqa: BLE001
        # Explicit no-LM path if processor-with-LM fails to import kenlm
        from transformers import AutoModelForCTC, AutoProcessor

        processor = AutoProcessor.from_pretrained(MODEL_ID)
        model = AutoModelForCTC.from_pretrained(MODEL_ID)
        _pipeline = pipeline(
            "automatic-speech-recognition",
            model=model,
            tokenizer=getattr(processor, "tokenizer", processor),
            feature_extractor=getattr(processor, "feature_extractor", processor),
            device=device,
        )
        _decode_mode = f"greedy_fallback:{type(first_err).__name__}"
        return _pipeline


@app.on_event("startup")
def load_model() -> None:
    get_pipeline()


@app.get("/health")
def health() -> dict[str, Any]:
    cuda = False
    try:
        import torch

        cuda = bool(torch.cuda.is_available())
    except Exception:  # noqa: BLE001
        cuda = False
    return {
        "status": "ok",
        "model_card": MODEL_ID,
        "model_loaded": _pipeline is not None,
        "decode_mode": _decode_mode,
        "cuda": cuda,
    }


@app.post("/transcribe")
async def transcribe(
    file: UploadFile = File(...),
    lang: Optional[str] = Form(DEFAULT_LANG),
) -> dict:
    """Accept a short audio file; return Amharic transcript text."""
    suffix = Path(file.filename or "audio.wav").suffix.lower() or ".wav"
    if suffix not in {".wav", ".flac", ".mp3", ".webm", ".m4a", ".ogg"}:
        raise HTTPException(status_code=400, detail=f"Unsupported audio type: {suffix}")

    raw = await file.read()
    if not raw:
        raise HTTPException(status_code=400, detail="Empty audio upload")

    tmp_path: Optional[Path] = None
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            tmp.write(raw)
            tmp_path = Path(tmp.name)

        pipe = get_pipeline()
        language = (lang or DEFAULT_LANG).strip() or DEFAULT_LANG
        t0 = time.perf_counter()

        try:
            result = pipe(
                str(tmp_path),
                chunk_length_s=20,
                stride_length_s=(4, 2),
            )
        except TypeError:
            result = pipe(str(tmp_path))

        latency = time.perf_counter() - t0

        if isinstance(result, dict):
            transcript = result.get("text") or ""
        elif isinstance(result, list) and result:
            transcript = result[0].get("text", "") if isinstance(result[0], dict) else str(result[0])
        else:
            transcript = str(result or "")

        return {
            "transcript": str(transcript).strip(),
            "language": language,
            "latency_sec": round(latency, 3),
            "model_card": MODEL_ID,
            "decode_mode": _decode_mode,
        }
    except HTTPException:
        raise
    except Exception as exc:  # noqa: BLE001 — surface remote ASR failures clearly
        raise HTTPException(status_code=500, detail=f"ASR failed: {exc}") from exc
    finally:
        if tmp_path is not None and tmp_path.exists():
            tmp_path.unlink(missing_ok=True)
