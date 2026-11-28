# FieldVoice — Step-by-Step Execution Log

## Step 1: Repository Setup & Branch Protection
- **Action:** Added remote `origin` (`https://github.com/yabuxd/5-omega.git`), fetched `origin/main`, checked out `main` (contains `LICENSE` only, commit `4ba9d6f`), and created working branch `docs/planning-and-setup`.
- **Status:** `main` is clean and untouched. All work proceeds on `docs/planning-and-setup`.

## Step 2: Operating Rules & Initial Research
- **Action:** Created `agent.md` codifying branching rules, code minimalism, step logging, and hackathon responsible-AI guardrails.
- **Action:** Conducted secondary web research on Ethiopian Health Extension Workers (HEWs), eCHIS (Electronic Community Health Information System), and Leyu Amharic speech resources to ground problem validation in documented facts rather than assumptions.

## Step 3: Architecture & Hackathon Execution Plan
- **Action:** Created `docs/PLAN.md` covering problem challenge (A), solution critique & minimum UX (B), AI pipeline & model verification checklist (C), minimal system architecture (D), 4-person team execution plan (E), and judging/demo strategy (F).
- **Next:** Confirm organizer-provided ASR model details and team hardware/environment before writing any application code.

## Step 4: Open-Source Multilingual ASR & API Provider Research
- **Action:** Evaluated open-source ASR models and inference options supporting both **Amharic** (`amh_Ethi`) and **Afaan Oromo** (`orm_Latn`), excluding proprietary/private-backed APIs (e.g., Addis AI).
- **Findings:**
  1. **Meta Omnilingual ASR (`facebook/omniASR-CTC-300M` / `omniASR-CTC-1B`)** — **MIT License** (commercial-friendly, Apache 2.0 compatible), supports 1,600+ languages including Amharic and Afaan Oromo, fast non-autoregressive CTC decoding.
  2. **`badrex/Ethio-ASR-multilingual-1B`** — Built on `w2v-bert-2.0` specifically for Ethiopian languages (Amharic, Afaan Oromo, Tigrinya, Sidama, Wolaytta), **CC-BY-NC 4.0** (non-commercial only).
  3. **`SaarAI/Amharic-ASR-v3`** — **CC-BY-4.0**, strong Amharic telephony/noise resilience, but Amharic-only (pair with `badrex/Ethio-ASR-oromo` if separate models are needed).
  4. **API / Hosting:** Serverless third-party APIs risk cold starts, missing custom models, or violating the rule against sending raw audio to third-party services. Best open-source API pattern: **self-hosted FastAPI** (local/Colab/Kaggle/HF Space) wrapping the open-weight model directly.

## Step 5: Official Hackathon Resource Guide Alignment
- **Action:** Reviewed the official *Open Source for Africa Hackathon / Resource Guide* (Hawassa University Institute of Technology).
- **Key Decisions:**
  - **Speech Dataset:** Selected **WAXAL** (`amh_asr_v2` & `orm_asr_v2`, CC BY-SA 4.0) as the official first-choice dataset over *Sagalee* (Oromo-only, CC BY-NC 4.0) and *Ethiopian Speech Flat* (license mismatch).
  - **Out-of-Scope Enforcement:** Confirmed **Leyu finished products and Leyu pretrained models are out of scope** and excluded.
  - **ASR Model:** Selected **Meta `facebook/omniASR-CTC-300M`** (MIT License, open-source, self-hosted, supports both Amharic and Afaan Oromo).
  - **Submission Checklist:** Added **Tibeb Events** deliverables (repo, pitch deck, live demo link if deployed, backup recording, test evidence, source links/versions/licenses) to `docs/PLAN.md`.

## Step 6: Hardware Reality Check
- **Observation:** Inspected dev machine Task Manager: **CPU-only (Intel UHD Graphics)**, **16.0 GB RAM with 12.6 GB in use (~3.2 GB available)**, and **Mobile Cellular** network.
- **Decision:** Avoid loading 1B+ models locally (OOM/CPU bottleneck) and avoid full dataset downloads over cellular (`streaming=True` on WAXAL). Plan for self-hosted remote GPU inference (HF Space / Colab FastAPI) for `omniASR-CTC-300M`/`1B`, or close background apps to benchmark `omniASR-CTC-300M` locally.

## Step 7: Storage Architecture Update (SQLite -> Supabase)
- **Action:** Updated `docs/PLAN.md` to use **Supabase (Postgres)** via a thin `backend/db.py` wrapper instead of SQLite.
- **Guardrails:** Keep it minimal (single `reports` table, no Supabase Auth/RLS bloat), store `SUPABASE_URL`/`SUPABASE_KEY` in `.env` (gitignored), and store synthetic text records only (never raw audio or real PII).

## Step 8: Local Python 3.12 Installation
- **Action:** Verified local toolchain (`Node.js v22.19.0` present; `ffmpeg` missing) and installed **Python 3.12.10** via `winget`.
- **Next:** Awaiting user answers to the 5 implementation-plan questions (ASR runtime, Supabase readiness, team/time split, `ffmpeg` setup, and demo language scope).

## Step 9: Complete Implementation Plan
- **Action:** Created `docs/IMPLEMENTATION_PLAN.md` detailing the minimal repo structure, Supabase SQL schema, remote-GPU `omniASR-CTC-300M` service, WAXAL streaming evaluation, deterministic Amharic extractor + 20-case synthetic test suite, FastAPI endpoints, React/Vite UI components, 4-person parallel tracks, and Tibeb Events submission checklist.
- **Next:** Create `feat/asr-eval` or `feat/backend` branch and begin Phase 0/1 once the user confirms.

## Step 10: Portion loop kickoff + Phase 0 hygiene (2026-11-28)
- **Action:** Fast-forwarded planning docs onto local `main`; `origin/main` still requires PR merges. Opened PR #1 (`chore/merge-planning-docs`). Repository ruleset `no-penetration` requires **3 approving reviews** (admin merge also blocked). Portion loop continues via feature branches + PRs until rules allow merge.
- **Action:** Branch `feat/phase-0-hygiene` from planning tip. Added `.gitignore`, `backend/.env.example`, `backend/requirements.txt`, `backend/schema.sql` (Supabase `reports` table).
- **Next:** Push Phase 0 PR; then Phase 1 ASR service on `feat/phase-1-asr`.

## Step 11: Phase 1 ASR client + remote service (2026-11-28)
- **Action:** Branch `feat/phase-1-asr`. Added `asr_service/app.py` (`omniASR_CTC_300M`, `POST /transcribe`), Colab tunnel guide, and lean `backend/asr.py` (imageio-ffmpeg → 16 kHz mono WAV → remote endpoint, 503-style unavailable errors).
- **Action:** Stored UI showcase reference at `docs/assets/FieldVoice_UI_Showcase.jpg` for Phase 4 dark/red mobile UI.
- **Note:** Stacked on Phase 0 tip because `main` merges remain blocked by 3-review ruleset.
- **Next:** Phase 2 deterministic Amharic extractor + synthetic eval cases.

## Step 12: Phase 2 Amharic extractor + synthetic eval (2026-11-28)
- **Action:** Branch `feat/phase-2-extractor`. Added `backend/extractor.py` (Amharic/Ethiopic/Arabic number normalization, keyword windows, sanity warnings) plus `eval/synthetic_cases.json` (22 cases) and `eval/eval_extraction.py`.
- **Result:** Field accuracy 1.0 across asserted fields; invented-field rate 0.0.
- **Next:** Phase 3 FastAPI + Supabase (`feat/phase-3-api`).

## Step 13: Phase 3 FastAPI + Supabase client (2026-11-28)
- **Action:** Branch `feat/phase-3-api`. Added `backend/db.py` (httpx PostgREST) and `backend/main.py` endpoints: `/health`, `/api/transcribe-and-extract`, `/api/extract`, `/api/reports` CRUD-lite.
- **Next:** Phase 4 React UI matching FieldVoice dark/red showcase.

## Step 14: Phase 4 UI from showcase mock (2026-11-28)
- **Action:** Branch `feat/phase-4-ui`. Built React+Vite+Tailwind mobile shell matching `docs/assets/FieldVoice_UI_Showcase.jpg`: splash, home, record (pulse/waveform), review with badges, reports filters, detail, success confetti, profile, bottom nav. ASR-down path uses paste-transcript fallback.
- **Verify:** `npm run build` succeeds.
- **Next:** Phase 5 README, WAXAL eval script, demo notes.

## Step 15: Phase 5 docs + WAXAL eval harness (2026-11-28)
- **Action:** Branch `feat/phase-5-docs`. Added root `README.md`, `docs/DEMO.md`, and `eval/eval_asr.py` (streaming WAXAL → remote ASR → jiwer). Documented extraction metrics; ASR WER/CER left blank until live Colab run.
- **Blocker:** `origin/main` ruleset still requires 3 approving reviews — portion PRs #1–#6 open; merge/delete loop waits on rule change or reviews.

## Step 10: Speak-to-Form Demo Mode, Search & CSV Export
- **Action:** Updated `frontend/src/App.jsx` so recording or uploading audio while ASR is offline preserves the user's audio playback and automatically loads/extracts rotating synthetic Amharic demo scenarios (`DEMO_SCENARIOS`) directly into `ReviewScreen` with an explicit Demo Mode banner.
- **Action:** Added **Search reports** and **Export CSV** (UTF-8 BOM for Ethiopic Fidel) to `ReportsScreen` in `frontend/src/components/screens.jsx`.

## Step 11: Report Assistant Chatbot
- **Action:** Added deterministic, zero-hallucination report Q&A module `backend/chat.py` and `POST /api/chat` endpoint in `backend/main.py` querying Supabase `reports`.
- **Action:** Added `chatReports()` in `frontend/src/api.js` and `ReportChatDrawer` in `frontend/src/components/screens.jsx` (accessible from both `ReportsScreen` and `ReportDetailScreen`) with quick-prompt chips for summary, full enclosed fields, missing fields, and sanitation notes.
