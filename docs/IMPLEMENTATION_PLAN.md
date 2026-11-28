# FieldVoice — Complete Implementation Plan

> **Branch Policy (`agent.md`):** Never commit to `main`. Work on feature branches (`feat/asr-eval`, `feat/backend`, `feat/frontend`), test, and merge only after explicit user confirmation.  
> **Hardware Reality:** Dev laptop is CPU-only with ~3.2 GB free RAM and mobile cellular. Keep local processes lean (<250 MB RAM) and run heavy ASR inference on a **self-hosted free GPU** (Google Colab / Kaggle / HF Space) or lightweight local CPU fallback.  
> **Compliance:** Open-source only (`facebook/omniASR-CTC-300M`, MIT). Evaluation dataset: **WAXAL** (`amh_asr_v2` / `orm_asr_v2`, CC BY-SA 4.0). **Excluded:** Private APIs (Addis AI) and Leyu finished products / pretrained models.

---

## 1. Repository Layout (Minimal & Clean)

```text
FieldVoice/
├── agent.md                      # Strict AI & contributor rules
├── LICENSE                       # Apache 2.0
├── README.md                     # Setup, architecture, eval metrics, credits, limitations
├── .gitignore                    # .env, __pycache__, node_modules, *.wav, *.pt, .venv
├── docs/
│   ├── PLAN.md                   # Strategy, problem critique, judging alignment
│   ├── IMPLEMENTATION_PLAN.md    # This step-by-step build blueprint
│   └── STEP_LOG.md               # Chronological log of every step
├── asr_service/                  # Self-hosted open-source ASR (Colab / HF Space / Local)
│   ├── app.py                    # Tiny FastAPI server wrapping omniASR-CTC-300M
│   └── requirements.txt          # torch, omnilingual-asr / transformers, fastapi, uvicorn
├── eval/                         # Unseen WAXAL + synthetic extraction evaluation
│   ├── eval_asr.py               # Stream 20-30 unseen WAXAL clips -> WER & CER (jiwer)
│   ├── eval_extraction.py        # Test 20+ synthetic Amharic transcripts -> field accuracy
│   └── synthetic_cases.json      # 20+ unseen synthetic household test cases
├── backend/                      # Local FastAPI + Supabase API (<150 MB RAM)
│   ├── .env.example              # SUPABASE_URL, SUPABASE_KEY, ASR_ENDPOINT_URL
│   ├── requirements.txt          # fastapi, uvicorn, httpx, python-dotenv, imageio-ffmpeg
│   ├── db.py                     # Thin Supabase PostgREST client (httpx, no heavy SDK/ORM)
│   ├── asr.py                    # Audio -> 16kHz mono WAV -> calls ASR_ENDPOINT_URL
│   ├── extractor.py              # Deterministic Amharic parser + sanity checks
│   └── main.py                   # 6 FastAPI endpoints + CORS + error handling
└── frontend/                     # React + Vite + Tailwind + Lucide
    ├── package.json
    ├── index.html
    └── src/
        ├── App.jsx               # Tab switch: New Report | History
        ├── api.js                # Thin fetch wrapper for FastAPI
        ├── components/
        │   ├── AudioCapture.jsx  # Mic recorder (MediaRecorder) + audio file upload
        │   ├── ReviewForm.jsx    # Editable transcript + flagged fields + Confirm & Save
        │   └── ReportHistory.jsx # Saved reports list + detail modal (transcript + fields)
        └── main.jsx
```

---

## 2. Phase 0 — Environment & Supabase Setup (15 mins)

1. **`.gitignore`:** Ignore `.env`, `.venv/`, `node_modules/`, `__pycache__/`, `*.wav`, `*.mp3`, `*.webm`, `*.pt`, `*.bin`.
2. **Supabase Project & Schema:**
   - Create a free Supabase project and run this exact SQL in the Supabase SQL Editor (single table, **no Auth/RLS bloat**):
     ```sql
     create table if not exists public.reports (
       id uuid primary key default gen_random_uuid(),
       household_ref text not null default '',
       visit_date text not null default '',
       household_members_count int4,
       children_count int4,
       water_sanitation_notes text not null default '',
       additional_observations text not null default '',
       raw_transcript text not null default '',
       edited_transcript text not null default '',
       created_at timestamptz not null default now()
     );
     ```
   - Copy `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (or `anon` key if RLS is disabled) into `backend/.env` (never commit `.env`).
3. **Python Virtual Environment (Local):**
   - Use Python 3.12.10: `python -m venv .venv` -> `.venv\Scripts\activate`.
   - Install `backend/requirements.txt` (`fastapi`, `uvicorn[standard]`, `httpx`, `python-dotenv`, `python-multipart`, `imageio-ffmpeg`). Using `imageio-ffmpeg` bundles a lightweight `ffmpeg` binary via pip so we don't need a manual system `ffmpeg` install!

---

## 3. Phase 1 — ASR Inference Spike & WAXAL Evaluation (Highest Priority)

**Branch:** `feat/asr-eval`

1. **Self-Hosted Open-Source ASR (`asr_service/app.py`):**
   - Load **`facebook/omniASR-CTC-300M`** (MIT License) once at startup on a **free GPU** (Google Colab + `cloudflared`/`ngrok` tunnel, or a **Hugging Face Docker Space**).
   - Expose one endpoint: `POST /transcribe` accepting `file` (16 kHz mono WAV) + `lang` (`amh_Ethi` default, `orm_Latn` supported) -> returns `{ "transcript": str, "language": str, "latency_sec": float }`.
   - **Why remote GPU:** Keeps local laptop RAM free (<3.2 GB available) and achieves <2s inference vs. minutes on CPU.
2. **WAXAL Evaluation (`eval/eval_asr.py`):**
   - Stream (`streaming=True`) **20–30 unseen clips** from Hugging Face `google/WaxalNLP` (`amh_asr_v2` and `orm_asr_v2`, CC BY-SA 4.0) to avoid downloading gigabytes over cellular.
   - Normalize reference & hypothesis text (strip punctuation, normalize Ethiopic whitespace/characters, document exact normalization in `README.md`).
   - Compute **WER** and **CER** using `jiwer`.
   - Have a fluent Amharic speaker manually review **at least 5 outputs** and record qualitative error notes (numbers, dialects, background noise).

---

## 4. Phase 2 — Deterministic Amharic Extractor & Test Suite

**Branch:** `feat/backend`

1. **Data Contract (`backend/extractor.py`):**
   - Input: `transcript: str`
   - Output:
     ```json
     {
       "fields": {
         "household_ref": null,
         "visit_date": "2026-11-28",
         "household_members_count": null,
         "children_count": null,
         "water_sanitation_notes": "",
         "additional_observations": ""
       },
       "field_status": {
         "household_ref": "missing",
         "visit_date": "defaulted",
         "household_members_count": "extracted",
         "children_count": "uncertain",
         "water_sanitation_notes": "extracted",
         "additional_observations": "missing"
       },
       "warnings": ["children_count exceeds household_members_count; please verify"]
     }
     ```
2. **Extraction Rules (Zero-Hallucination):**
   - **Number normalization:** Map Amharic number words (`አንድ`..`አስር`, `ሃያ`, etc.) and Ethiopic numerals (`፩`..`፲`) + Arabic digits (`0-9`) to integers.
   - **Household Ref:** Match patterns near `ቤት ቁጥር` / `መለያ` / `HH-` or digit sequences.
   - **Member & Children Counts:** Match integer near `የቤተሰብ አባላት` / `አባላት` / `ሰዎች` and `ልጆች` / `ህጻናት`.
   - **Sanitation Notes:** Extract clauses/sentences containing keywords (`ውሃ`, `ሽንት ቤት`, `መጸዳጃ`, `ንጽህና`, `ቆሻሻ`).
   - **Additional Observations:** Remaining relevant clauses not captured above (never invent text).
   - **Sanity Checks:**
     - Never invent missing fields -> set `null` / `""` and mark `"missing"`.
     - If `children_count > household_members_count` or ambiguous match -> mark `"uncertain"` and add a warning.
3. **Extraction Evaluation (`eval/eval_extraction.py`):**
   - Author `eval/synthetic_cases.json` with **20+ diverse synthetic Amharic transcripts** (including missing fields, spoken numbers, noisy/partial phrases, and edge cases like `0` children).
   - Report per-field accuracy and false-positive rate (how often it hallucinates a missing field—target: **0%**).

---

## 5. Phase 3 — FastAPI Backend & Supabase Persistence

**Branch:** `feat/backend`

1. **`backend/db.py`:**
   - Use `httpx` directly against Supabase PostgREST (`/rest/v1/reports`) — **zero heavy ORM or extra SDK bloat**, async-ready, ~50 lines of code.
   - Methods: `insert_report(data)`, `list_reports(limit=50)`, `get_report(report_id)`.
2. **`backend/asr.py`:**
   - Convert uploaded `.webm`/`.mp3`/`.m4a`/`.wav` to **16 kHz mono WAV** in a temp file using `imageio-ffmpeg`, send to `ASR_ENDPOINT_URL`, and clean up the temp file immediately.
   - **Graceful fallback:** If `ASR_ENDPOINT_URL` is unreachable/times out, return HTTP `503` with a clear message so the frontend lets the worker type/paste the transcript manually without losing work.
3. **`backend/main.py` Endpoints:**
   - `GET /health` -> `{ "status": "ok", "asr_configured": bool, "supabase_configured": bool }`
   - `POST /api/transcribe-and-extract` -> audio upload -> `asr.transcribe()` -> `extractor.extract()` -> returns `{ raw_transcript, fields, field_status, warnings, latency_sec }`.
   - `POST /api/extract` -> `{ transcript }` -> re-runs `extractor.extract()` after manual transcript edits.
   - `POST /api/reports` -> validates payload -> `db.insert_report()` -> returns saved record.
   - `GET /api/reports` -> `db.list_reports()` (newest first).
   - `GET /api/reports/{id}` -> `db.get_report(id)`.

---

## 6. Phase 4 — Minimal React + Vite + Tailwind Frontend

**Branch:** `feat/frontend`

1. **Setup:** `npm create vite@latest frontend -- --template react`, install `lucide-react` and `tailwindcss`.
2. **Single-Page 2-Tab UI (`App.jsx`):**
   - **Tab 1: New Household Report**
     - `AudioCapture.jsx`: Record via browser `MediaRecorder` (with live timer & `<audio>` playback) OR upload audio file. Single primary CTA: **Transcribe & Extract**.
     - `ReviewForm.jsx`:
       - **Left/Top:** Editable Amharic Transcript textarea + optional **"Re-extract Fields"** button.
       - **Right/Bottom:** 6 structured fields with color-coded status badges (`Extracted` green, `Missing` amber, `Uncertain` red) + inline warning banner.
       - **Save CTA:** **Confirm & Save Report** (disabled until user reviews; preserves both `raw_transcript` and `edited_transcript`).
   - **Tab 2: Report History (`ReportHistory.jsx`)**
     - Clean table (`household_ref`, `visit_date`, `members`, `children`, `created_at`).
     - Click any row to view full verified fields + original raw transcript.
3. **Offline/Error Resilience:** If ASR fails or Supabase is slow, show a clear inline alert and keep form data intact in React state.

---

## 7. Phase 5 — 4-Person Parallel Execution Schedule

| Track | Owner | Deliverable | Merge Order |
|---|---|---|---|
| **Track 1: ASR & WAXAL Eval** | Person A | `asr_service/app.py` running on Colab/HF Space + `eval/eval_asr.py` WER/CER results | 1st (`feat/asr-eval`) |
| **Track 2: Extractor & Synthetic Eval** | Person B | `backend/extractor.py` + `eval/synthetic_cases.json` (20+ cases) + `eval/eval_extraction.py` | 2nd (`feat/backend`) |
| **Track 3: FastAPI & Supabase** | Person C | Supabase `reports` table + `backend/db.py`, `backend/asr.py`, `backend/main.py` | 2nd (`feat/backend`) |
| **Track 4: Frontend & Demo Prep** | Person D | `frontend/` React UI + `README.md` + 5-min demo script & backup recording | 3rd (`feat/frontend`) |

---

## 8. Phase 6 — Verification, Demo & Tibeb Events Submission

1. **Pre-Demo Checklist:**
   - [ ] `GET /health` returns `ok` for both ASR and Supabase.
   - [ ] End-to-end live test: Record 15s synthetic Amharic audio -> real transcript -> extracted fields with 1 intentionally missing field flagged -> manual edit -> Save to Supabase -> reload History tab and verify persistence.
   - [ ] `eval/eval_asr.py` WER/CER numbers and `eval/eval_extraction.py` accuracy numbers recorded honestly in `README.md`.
   - [ ] Fluent speaker review of >=5 ASR outputs documented.
   - [ ] Backup screen-recording video captured (in case mobile cellular drops during live pitch).
2. **Tibeb Events Deliverables:**
   - Public GitHub repo (Apache 2.0, clean `main` merged only after final confirmation, no `.env`/weights/datasets committed).
   - Pitch deck + live demo link (or local + remote ASR demo) + backup video recording.
   - `README.md` with exact source links, versions, licenses (`omniASR-CTC-300M` MIT, `WAXAL` CC BY-SA 4.0), test evidence, and explicit limitations.
