"""
Self-hosted Omnilingual ASR FastAPI service for FieldVoice.

Run on Google Colab (GPU) or any CUDA host — not on the lean laptop backend.

  pip install -r requirements.txt
  uvicorn app:app --host 0.0.0.0 --port 7860

Then expose with cloudflared/ngrok and set ASR_ENDPOINT_URL on the laptop.

Model: facebook/omniASR-CTC-300M (MIT) via model_card omniASR_CTC_300M.
Audio must be WAV/FLAC, mono, preferably 16 kHz, under ~40 seconds.
"""

from __future__ import annotations

import tempfile
import time
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

MODEL_CARD = "omniASR_CTC_300M"
DEFAULT_LANG = "amh_Ethi"

app = FastAPI(title="FieldVoice ASR", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

_pipeline = None


def get_pipeline():
    global _pipeline
    if _pipeline is None:
        from omnilingual_asr.models.inference.pipeline import ASRInferencePipeline

        # device=None lets the library pick CUDA when available
        _pipeline = ASRInferencePipeline(model_card=MODEL_CARD, device=None)
    return _pipeline


@app.on_event("startup")
def load_model() -> None:
    get_pipeline()


@app.get("/health")
def health() -> dict:
    return {
        "status": "ok",
        "model_card": MODEL_CARD,
        "model_loaded": _pipeline is not None,
    }


@app.post("/transcribe")
async def transcribe(
    file: UploadFile = File(...),
    lang: Optional[str] = Form(DEFAULT_LANG),
) -> dict:
    """Accept a short audio file; return Amharic/Oromo transcript text."""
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

        pipeline = get_pipeline()
        language = (lang or DEFAULT_LANG).strip() or DEFAULT_LANG
        t0 = time.perf_counter()

        # CTC cards ignore language conditioning; still accept `lang` for API
        # compatibility with LLM variants and for client logging.
        try:
            texts = pipeline.transcribe(
                [str(tmp_path)],
                lang=[language],
                batch_size=1,
            )
        except TypeError:
            texts = pipeline.transcribe([str(tmp_path)], batch_size=1)

        latency = time.perf_counter() - t0
        transcript = (texts[0] if texts else "") or ""
        if isinstance(transcript, (list, tuple)):
            transcript = " ".join(str(x) for x in transcript)

        return {
            "transcript": str(transcript).strip(),
            "language": language,
            "latency_sec": round(latency, 3),
            "model_card": MODEL_CARD,
        }
    except HTTPException:
        raise
    except Exception as exc:  # noqa: BLE001 — surface remote ASR failures clearly
        raise HTTPException(status_code=500, detail=f"ASR failed: {exc}") from exc
    finally:
        if tmp_path is not None and tmp_path.exists():
            tmp_path.unlink(missing_ok=True)
