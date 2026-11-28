# FieldVoice

**Amharic voice-to-structured household visit reports for Ethiopian Health Extension Workers (HEWs), with mandatory human verification before save.**

[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)
[![Python](https://img.shields.io/badge/Python-3.12+-3776AB.svg)](https://www.python.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB.svg)](https://react.dev/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.165-009688.svg)](https://fastapi.tiangolo.com/)

---

## The Problem

Ethiopian Health Extension Workers (HEWs) frequently face a dual-reporting burden (paper registers plus eCHIS / Digital Family Folder tablets). Typing mixed Amharic Fidel script and numeric household observations on a small mobile or tablet virtual keyboard is slow and error-prone in the field.

FieldVoice lets workers speak visit notes naturally in Amharic, transcribes the audio with open-source ASR, extracts structured fields deterministically without inventing missing data, and requires explicit human review before saving.

> Note: This is a hackathon prototype exploring voice-assisted data entry; it is not a clinical study and makes no unverified time-saved or accuracy claims beyond the evaluation suite below.

---

## Key Features

- **Amharic Voice Capture & Upload:** Record directly in the browser (`MediaRecorder` `.webm`) or upload `.wav`, `.mp3`, `.m4a`, `.ogg`, or `.flac` audio.
- **Open-Source Amharic ASR + Offline Fallback:** Connects to self-hosted `SaarAI/Amharic-ASR-v3` (Colab GPU) or Hugging Face Inference, with an automatic **Demo Mode / Manual Transcript** fallback when ASR is offline.
- **Zero-Hallucination Deterministic Extraction:** Extracts `household_ref`, `visit_date`, `household_members_count`, `children_count`, `water_sanitation_notes`, and `additional_observations` using Amharic cues, Ethiopic numerals, and Amharic number words. Missing fields are flagged rather than guessed.
- **Mandatory Human-in-the-Loop Review:** Workers can play back audio, edit the transcript, re-run extraction, or edit individual fields before clicking **Save Report**.
- **Report History, Search, CSV Export & Amharic Q&A:** Browse saved reports, filter by time/keyword, export UTF-8 BOM CSV, and query saved reports in Amharic or English via the deterministic Report Chatbot.

---

## Demo

![FieldVoice UI](docs/assets/FieldVoice_UI_Showcase.jpg)

See [`docs/DEMO.md`](docs/DEMO.md) for the 5-minute pitch and live-demo checklist.

---

## Architecture

```mermaid
flowchart LR
    UI["Browser (React + Vite)"] -->|"Audio / Transcript / Query"| API["FastAPI Backend"]
    API -->|"16 kHz Mono WAV"| ASR["Remote ASR (SaarAI/Amharic-ASR-v3)"]
    ASR -->|"Raw Amharic Transcript"| API
    API -->|"Deterministic Cue + Number Parser"| EXT["Amharic Extractor"]
    API -->|"Verified Report (Human Confirmed)"| DB["Supabase Postgres (PostgREST)"]
    API -->|"Deterministic Keyword Q&A"| CHAT["Amharic Report Chatbot"]
```

Detailed design decisions and trade-offs: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 19, Vite 8, Tailwind CSS v4, Lucide Icons, Oxlint |
| **Backend** | Python 3.12, FastAPI, Pydantic v2, `httpx`, `imageio-ffmpeg` |
| **ASR Service** | `SaarAI/Amharic-ASR-v3` (CC-BY-4.0), PyTorch, Transformers, `pyctcdecode` (optional KenLM) |
| **Database** | Supabase Postgres via PostgREST (`backend/schema.sql`) |
| **Evaluation** | Synthetic Amharic extraction suite + streaming `google/WaxalNLP` (`amh_asr_v2`) ASR eval |

---

## Getting Started

### Prerequisites
- **Python 3.12+**
- **Node.js 20+** and **npm**
- *(Optional)* A free **Supabase** project for persistence and a **Google Colab GPU** or **HF_TOKEN** for live ASR (the app still runs in Demo/Manual mode without them)

### 1. Clone & Configure Environment

```bash
git clone <YOUR_REPO_URL>
cd FieldVoice
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Edit `backend/.env` with your `SUPABASE_URL`, `SUPABASE_KEY`, and optionally `ASR_ENDPOINT_URL` or `HF_TOKEN`. If using Supabase, run [`backend/schema.sql`](backend/schema.sql) in the Supabase SQL Editor.

### 2. Install Dependencies

```bash
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r backend/requirements-dev.txt
cd frontend && npm install && cd ..
```

### 3. Run Backend & Frontend

In terminal 1 (backend):
```bash
cd backend && uvicorn main:app --reload --port 8000
```

In terminal 2 (frontend):
```bash
cd frontend && npm run dev
```

Open the Vite URL (default `http://localhost:5173`). API requests proxy automatically to `http://127.0.0.1:8000`.

### 4. Run Tests, Linter & Extraction Eval

```bash
python -m unittest discover -s tests -v
cd frontend && npm run lint && npm run build
python eval/eval_extraction.py
```

---

## Project Structure

```text
FieldVoice/
├── .github/            # CI workflow, PR template, and issue templates
├── asr_service/        # Self-hosted SaarAI/Amharic-ASR-v3 FastAPI service for Colab/GPU
├── backend/            # Lean FastAPI API, audio normalizer, Amharic extractor, chat, Supabase client
├── docs/               # Architecture, demo script, planning docs, and UI showcase image
├── eval/               # Deterministic extraction evaluation + WAXAL streaming ASR eval
├── frontend/           # Responsive dark/red React + Vite + Tailwind UI
├── scripts/            # Local utility scripts (Supabase connectivity smoke check)
├── tests/              # Unit and API integration tests
├── Makefile            # Common install, dev, build, lint, test, and eval commands
├── pyproject.toml      # Ruff and pytest configuration
└── LICENSE             # Apache 2.0
```

---

## API Overview

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Returns `asr_configured`, `asr_provider`, and `supabase_configured` status flags |
| `POST` | `/api/transcribe-and-extract` | Accepts multipart audio, normalizes to 16 kHz mono WAV, runs ASR + extraction |
| `POST` | `/api/extract` | Accepts `{ "transcript": "..." }` and returns extracted fields, statuses, and warnings |
| `POST` | `/api/reports` | Saves a human-confirmed report to Supabase |
| `GET` | `/api/reports` | Lists saved reports (newest first, `limit` 1–100) |
| `GET` | `/api/reports/{id}` | Fetches a single saved report by ID |
| `POST` | `/api/chat` | Answers Amharic/English questions strictly from saved Supabase reports |

---

## Evaluation

### Deterministic Field Extraction
Run `python eval/eval_extraction.py` against [`eval/synthetic_cases.json`](eval/synthetic_cases.json):

| Metric | Result (2026-11-28) |
| --- | --- |
| Synthetic Amharic cases | 22 |
| Asserted field accuracy | **1.0** |
| Invented-field rate | **0.0** |

### ASR Evaluation (`google/WaxalNLP` `amh_asr_v2`)
Streams clips via Hugging Face `datasets` (`streaming=True`) without downloading the full dataset:

```bash
pip install datasets jiwer soundfile
export ASR_ENDPOINT_URL=https://YOUR-TUNNEL.trycloudflare.com
python eval/eval_asr.py
```

---

## Roadmap

- [ ] Collect qualitative feedback from fluent Amharic speakers and HEWs on field terminology
- [ ] Support offline-first IndexedDB draft queueing for low-connectivity rural clinics
- [ ] Add multi-region Amharic number-word and date-format variants

---

## Responsible AI, Privacy & Attribution

- **Human-in-the-loop:** Unverified ASR output is never auto-saved.
- **Synthetic data only:** Do not commit real patient PII, audio recordings, or model weights.
- **Open weights & datasets:**
  - `SaarAI/Amharic-ASR-v3` (CC-BY-4.0)
  - `google/WaxalNLP` (`amh_asr_v2`, CC BY-SA 4.0)
  - Built for **Leyu & Open Source for Africa / Tibeb Events**

## License

Licensed under the [Apache License 2.0](LICENSE).
