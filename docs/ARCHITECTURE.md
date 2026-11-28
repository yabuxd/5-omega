# FieldVoice Architecture

## 1. System Overview

FieldVoice is split into three decoupled runtime components plus an offline evaluation suite:

1. **Frontend (`frontend/`)**: Responsive React 19 + Vite + Tailwind CSS v4 single-page application. Handles browser audio recording (`MediaRecorder`), audio file upload, human-in-the-loop review/editing, report history filtering, CSV export, and the Amharic report chatbot drawer.
2. **Lean Local Backend (`backend/`)**: FastAPI service with zero heavy ML dependencies (`torch` is intentionally excluded so it runs smoothly on CPU-only laptops). Normalizes uploaded audio to 16 kHz mono PCM WAV via `imageio-ffmpeg`, forwards audio to the remote ASR endpoint (or Hugging Face Inference API), runs deterministic Amharic field extraction, serves the Amharic Q&A helper, and persists verified reports to Supabase Postgres via PostgREST (`httpx`).
3. **Remote ASR Service (`asr_service/`)**: Self-hosted FastAPI wrapper around `SaarAI/Amharic-ASR-v3` designed to run on a GPU host (e.g., Google Colab + `cloudflared` tunnel). Loads the model once at startup and falls back to greedy CTC decoding if `kenlm` / `pyctcdecode` is unavailable.

---

## 2. Data Flow

```mermaid
sequenceDiagram
    participant HEW as Health Extension Worker
    participant FE as React Frontend
    participant BE as FastAPI Backend
    participant ASR as Remote ASR (SaarAI)
    participant DB as Supabase Postgres

    HEW->>FE: Record / Upload Amharic Audio
    FE->>BE: POST /api/transcribe-and-extract
    BE->>BE: Normalize audio to 16 kHz mono WAV (ffmpeg)
    BE->>ASR: POST /transcribe (WAV)
    ASR-->>BE: Raw Amharic transcript
    BE->>BE: Deterministic extractor (cues + numbers)
    BE-->>FE: transcript + fields + field_status + warnings
    HEW->>FE: Review, edit transcript/fields, re-extract if needed
    HEW->>FE: Click "Save Report"
    FE->>BE: POST /api/reports
    BE->>DB: PostgREST insert (/rest/v1/reports)
    DB-->>BE: Saved row
    BE-->>FE: 200 OK (saved report)
```

---

## 3. Key Design Decisions & Trade-offs

| Decision | Rationale | Trade-off |
| --- | --- | --- |
| **Remote GPU ASR (`asr_service/`) + lean laptop backend** | Target laptops have CPU-only hardware and limited RAM (~3 GB free), which cannot comfortably host ~0.6B ASR weights locally. | Requires network/tunnel connectivity for live ASR; mitigated by automatic Demo Mode and Manual Transcript fallback. |
| **Deterministic Amharic extractor (`backend/extractor.py`)** | Zero hallucination: unmentioned fields stay `null`/`""` and are marked `missing` or `uncertain`. Predictable, fast, and testable offline without LLM API keys. | Less flexible on unexpected phrasing or heavy dialectal variations than an LLM; requires expanding cue lists over time. |
| **Direct `httpx` PostgREST (`backend/db.py`) instead of an ORM** | Keeps `backend/requirements.txt` minimal (6 packages) and async-native with zero migration/ORM boilerplate. | Assumes Supabase PostgREST conventions and a simple single-table schema (`backend/schema.sql`). |
| **Mandatory human confirmation before save** | Prevents ASR or extraction errors from entering health records silently; preserves both `raw_transcript` and `edited_transcript`. | Adds one extra review step per visit report. |
| **Deterministic Amharic Report Q&A (`backend/chat.py`)** | Answers queries strictly from saved Supabase rows without fabricating statistics or medical advice. | Supports structured intents (household ref, missing fields, water/sanitation, summaries, keyword search) rather than open-ended generative reasoning. |
