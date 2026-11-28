# FieldVoice

Amharic voice → structured household visit reports for Ethiopian Health Extension Workers (HEWs), with **mandatory human verification** before save.

> Hypothesis (not a clinical study): speaking visit notes in Amharic reduces Fidel virtual-keyboard friction versus typing on a small tablet, especially for mixed numeric + qualitative observations. Secondary evidence: documented eCHIS / Digital Family Folder dual-reporting burden (paper + tablet). We do **not** invent interview stats or time-saved percentages.

![FieldVoice UI](docs/assets/FieldVoice_UI_Showcase.jpg)

## Architecture

```text
Browser (React)  →  Local FastAPI  →  Remote SaarAI Amharic ASR (Colab GPU)
                         │                    SaarAI/Amharic-ASR-v3 (CC-BY-4.0)
                         ├─ deterministic Amharic extractor
                         └─ Supabase Postgres (verified text only)
```

| Piece | Role |
| --- | --- |
| `frontend/` | Responsive dark/red UI (splash, record, review, history, profile) |
| `backend/` | Lean FastAPI: normalize audio, call ASR, extract, persist |
| `asr_service/` | Self-hosted `SaarAI/Amharic-ASR-v3` FastAPI for Colab/GPU |
| `eval/` | Synthetic extraction suite + streaming WAXAL ASR eval |

## Setup

### 1. Supabase

1. Create a free project.
2. Run [`backend/schema.sql`](backend/schema.sql) in the SQL editor.
3. Copy URL + key into `backend/.env` (from [`backend/.env.example`](backend/.env.example)).

### 2. Local backend (lean — no torch)

```bash
cd backend
# Windows: use Python 3.12 full install path if `python` is a Store stub
python -m venv ..\.venv
..\.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env   # then edit
uvicorn main:app --reload --port 8000
```

### 3. Remote ASR (Colab GPU) + Hub datasets

- **Model weights:** `SaarAI/Amharic-ASR-v3` from the Hub — run via [`asr_service/colab_setup.md`](asr_service/colab_setup.md)
- **Speech data:** `google/waxal` (`amh_asr_v2`) — [`eval/DATASETS.md`](eval/DATASETS.md) (no Docker)

```env
ASR_ENDPOINT_URL=https://YOUR-TUNNEL.trycloudflare.com
HF_TOKEN=hf_xxx   # optional; Hub download / gated datasets
```

If ASR is down, paste a transcript from `eval/samples/manifest.json`.

### 4. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL. API calls proxy to `http://127.0.0.1:8000`.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/health` | ASR + Supabase config flags |
| POST | `/api/transcribe-and-extract` | multipart audio → transcript + fields |
| POST | `/api/extract` | `{ transcript }` → fields (after edits) |
| POST | `/api/reports` | human-confirmed save |
| GET | `/api/reports` | newest first |
| GET | `/api/reports/{id}` | detail |

## Evaluation

### Information extraction (deterministic)

```bash
python eval/eval_extraction.py
```

**Latest local run (2026-11-28):**

| Metric | Value |
| --- | --- |
| Cases | 22 synthetic Amharic transcripts |
| Field accuracy (asserted fields) | **1.0** |
| Invented-field rate | **0.0** |

### Datasets (Hugging Face Hub — no Docker)

| Dataset | Hub | Role |
| --- | --- | --- |
| **WAXAL Amharic** | [`google/WaxalNLP`](https://huggingface.co/datasets/google/WaxalNLP) (`amh_asr_v2`) | Speech + ASR eval (CC BY-SA 4.0) |
| Synthetic visits | `eval/synthetic_cases.json` | Extractor tests (text) |

```powershell
# needs HF_TOKEN in backend/.env
.\.venv\Scripts\python.exe eval\fetch_amharic_dataset.py --n 12
```

Details: [`eval/DATASETS.md`](eval/DATASETS.md).

### ASR (WAXAL, streaming)

```bash
pip install datasets jiwer soundfile
set ASR_ENDPOINT_URL=https://YOUR-TUNNEL
python eval/eval_asr.py
```

Uses `google/WaxalNLP` / `amh_asr_v2` (CC BY-SA 4.0) with `streaming=True`.  
**WER/CER:** run against a live endpoint and paste real numbers — do not invent them.

Normalization (documented in `eval/eval_asr.py`): lowercase; strip non-Ethiopic/Latin punctuation; collapse whitespace.

Qualitative Amharic speaker review of ≥5 outputs: *pending — log informal notes only, not a clinical study.*

## Demo

See [`docs/DEMO.md`](docs/DEMO.md) for the 5-minute pitch checklist. Start Colab ~10 minutes early and keep a backup recording.

## Responsible AI & privacy

- Human must **Confirm & Save** — never auto-save unverified AI output.
- Store **synthetic text** only (transcripts + fields). Never commit audio, weights, or real patient PII.
- No proprietary ASR APIs (Addis AI etc.). Leyu finished products / Leyu pretrained models are **out of scope**.
- Self-host open weights; laptop never loads the ~0.6B ASR model locally (hardware: CPU-only, ~3 GB free RAM).

## Licenses & attribution

| Asset | License / note |
| --- | --- |
| This repository | [Apache 2.0](LICENSE) |
| `SaarAI/Amharic-ASR-v3` | CC-BY-4.0 (Amharic CTC + KenLM) |
| WAXAL (`amh_asr_v2` / `orm_asr_v2`) | CC BY-SA 4.0 |
| Hackathon / community | Credit Leyu & Open Source for Africa / Tibeb Events organizers |

## Limitations

- Background noise, dialect variation, and Amharic number-word / code-switching errors.
- Prefer clips under ~40 seconds for demos (service chunks longer audio).
- Speaking sensitive household details aloud may be socially awkward.
- Connectivity: Colab tunnels can drop; manual transcript path is the safety net.

## Repo layout

```text
FieldVoice/
├── agent.md
├── asr_service/
├── backend/
├── docs/
├── eval/
└── frontend/
```
