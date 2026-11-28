# FieldVoice — Expanded Architecture & Execution Plan

> **Status:** Planning phase (no application code written yet).  
> **Branch:** `docs/planning-and-setup` (`main` remains clean and untouched).

---

## A. Challenge the Problem

### 1. Is "repetitive manual household reporting" defensible?
**Partially — as stated, it is too vague and risks sounding like "typing is annoying."**  
However, secondary research on Ethiopia's **Electronic Community Health Information System (eCHIS)** and the **Digital Family Folder (DFF)** reveals a much stronger, documented operational bottleneck:
- **Fact (Ministry of Health / peer-reviewed eCHIS studies):** During eCHIS rollouts, Health Extension Workers (HEWs) are often required to maintain **parallel reporting workflows** — recording household visits on paper family folders first and later transcribing/back-filling them into the digital eCHIS tablet/app, causing workload duplication and lagging/inconsistent entries.
- **Fact:** Rural HEWs face **touchscreen/digital literacy friction** (short initial training, complex multi-screen navigation in eCHIS) and **connectivity/power constraints**.
- **Assumption (unvalidated):** That *speaking Amharic* into a form-filling app is faster, less error-prone, and more acceptable to HEWs during or right after a household visit than tapping structured checkboxes or paper forms.

### 2. Alternative Explanations for Reporting Burden
If judges ask *"Why not just improve the tablet UI?"*, we must acknowledge alternative causes:
1. **Policy/dual-entry mandate** (paper + eCHIS), which voice alone does not eliminate unless FieldVoice replaces the manual transcription step.
2. **Connectivity & power outages**, which block cloud-based tools (making offline/local-first or lightweight edge execution important long-term).
3. **Complex form navigation** — tapping 5 checkboxes might actually be faster than speaking if the form is purely categorical. Voice wins specifically for **unstructured narrative observations** (sanitation notes, follow-up context) and **batch post-visit recap** when hands are busy or typing Amharic Fidel on a small screen is slow.

### 3. How to Validate Without Fabricating Research
- **Do NOT** invent interviews, percentages, or time-saved numbers.
- **Do** cite documented eCHIS/DFF dual-reporting and usability findings from Ethiopian MoH / peer-reviewed literature as secondary evidence.
- **Do** frame FieldVoice honestly as a **workflow hypothesis**: *"Amharic voice-to-structured-form reduces Fidel typing friction and bridges paper/verbal visit notes into structured digital records, with mandatory human verification."*
- If any team member has access to a health worker or Amharic speaker for a 10-minute informal test, log it transparently as an informal usability check, not a clinical study.

---

## B. Improve the Solution

### 1. Does Voice Genuinely Solve This?
- **Where voice helps:** Capturing household visit summaries naturally in Amharic without slow Fidel virtual-keyboard typing, especially for mixed numeric + qualitative observations (household size, children count, water/sanitation condition, general notes).
- **Where voice fails (Failure Cases):**
  1. **Background noise:** Rural households, children, livestock, wind -> degraded ASR.
  2. **Code-switching & numbers:** Amharic spoken numbers vs. Arabic numerals (`ሁለት` vs `2`), or mixed English medical/admin terms (`latrine`, `ID`).
  3. **Dialect & accent variation:** Non-Addis dialects (e.g., Shewa, Gojjam, Wollo) may have higher WER.
  4. **ASR errors cascading into extraction:** If ASR mishears `3` as `8` or drops a negation (`አልተገኘም` vs `ተገኘ`), extraction silently populates wrong data unless flagged for human review.
  5. **Privacy/social awkwardness:** Speaking sensitive household details aloud in front of neighbors.

### 2. Are the Proposed Fields Convincing?
The 6 prototype fields are a **good minimal core**, but to look credible to health/AI judges without bloating scope, refine their types and constraints:
1. `household_ref` (string, e.g., `HH-1042` — often typed or spoken digit-by-digit; allow easy manual entry/edit).
2. `visit_date` (ISO date string, defaults to today if omitted, or extracted if spoken).
3. `household_members_count` (integer >= 1, nullable).
4. `children_count` (integer >= 0, nullable — validate `children_count <= household_members_count` as a sanity check!).
5. `water_sanitation_notes` (text / structured summary of water source, latrine, hygiene observations).
6. `additional_observations` (text — fallback bucket for relevant visit context not captured above).

### 3. Minimum Viable UX
One clean, single-page workflow (plus a compact History tab/drawer):
1. **Capture:** Big Record button (MediaRecorder API) + Upload Audio button (`.wav`, `.mp3`, `.webm`, `.m4a`).
2. **Process:** Loading state showing `Transcribing Amharic...` -> `Extracting fields...`.
3. **Review & Verify (Core Screen):**
   - Left/Top: **Audio playback** (optional if trivial `<audio>` tag) + **Editable Amharic Transcript**.
   - Right/Bottom: **Structured Form** with clear visual badges:
     - `Extracted` (pre-filled from transcript)
     - `Missing` (blank, highlighted for user input)
     - `Uncertain / Check` (e.g., `children_count > household_members_count` or low-confidence match)
4. **Confirm & Save:** Explicit button (`Confirm & Save Report`) — never auto-save unverified AI output.
5. **History:** Simple table/list of saved reports with click-to-view details (raw transcript + verified fields + timestamp).

---

## C. Verify the AI Architecture (Highest-Risk Dependency)

### 1. Immediate Blocking Question: What is the Organizer-Provided ASR Model?
- **Primary approach:** Use **Meta Omnilingual ASR (`facebook/omniASR-CTC-300M`)** (MIT License, open-source, self-hosted, supports both Amharic `amh_Ethi` and Afaan Oromo `orm_Latn`).
- **Hardware Constraint (Verified):** Target dev laptop is **CPU-only (Intel UHD, no discrete GPU)** with **16 GB RAM (only ~3.2 GB available)** and **Mobile Cellular** connection.
  - **Remote Open-Source GPU (Recommended):** Run `omniASR-CTC-300M` (or `1B`) in a **self-hosted Hugging Face Space / Google Colab FastAPI endpoint** so local RAM stays free and inference is fast (<2s).
  - **Local CPU Fallback:** Test `omniASR-CTC-300M` locally only with other apps closed (tight on ~3.2 GB free RAM), or keep `faster-whisper` (`int8`) as an emergency low-RAM local fallback.
- **Strictly excluded:** Proprietary/private APIs (e.g., Addis AI) and Leyu finished products / Leyu pretrained models (explicitly out of scope per the Hackathon Resource Guide).
- **Evaluation Dataset (from Official Guide):** **WAXAL** (`amh_asr_v2` for Amharic, `orm_asr_v2` for Afaan Oromo; Digital Umuganda AfriVoice, **CC BY-SA 4.0**). Use streaming (`streaming=True`) for small samples over cellular to avoid downloading full datasets.
- **Audio:** Normalize all incoming audio to **16 kHz mono WAV** via `ffmpeg`.

### 2. Separate ASR and Extraction Pipelines
- **Stage 1 — ASR (`asr.py`):**
  - Input: Raw audio file -> normalized via `ffmpeg` / `torchaudio` / `librosa` to **16 kHz mono WAV**.
  - Output: `{ "transcript": str, "duration_sec": float, "model_id": str }`.
- **Stage 2 — Information Extraction (`extractor.py`):**
  - **Rule:** Do NOT send audio or PII to external cloud LLMs.
  - **Primary approach (fast, deterministic, zero-hallucination, works offline):**
    - Amharic-aware **regex + keyword + number-word normalizer** (converting Amharic number words `አንድ..አስር..` and Ethiopic numerals `፩..` to integers, matching domain cues like `ቤተሰብ/አባላት`, `ልጆች/ህጻናት`, `ውሃ/ሽንት ቤት/ንጽህና`, `ቤት ቁጥር`).
    - Return `{ fields, field_status: { field: "extracted" | "missing" | "uncertain" }, warnings: [] }`.
  - **Optional enhancement (only if time & local hardware allow):** A small local open-weights LLM or zero-shot extractor, strictly constrained to JSON schema with `null` for missing fields. Keep the deterministic extractor as the reliable baseline.

### 3. Fallback if Organizer Model Inference Fails
- If local GPU is unavailable or the organizer model is too slow on CPU:
  1. Check if organizers provide an **official hosted inference endpoint** for the hackathon model.
  2. Use a smaller open Amharic Whisper/Wav2Vec2 checkpoint compatible with CPU/available GPU (while still crediting Leyu & organizers).
  3. **Never** fake ASR output in the live demo. If inference takes 10-15s on CPU, show a real progress state and use 10-20s audio clips.

---

## D. Finalize Minimal System Architecture

Keep the codebase tiny: **~4 backend files, ~3 frontend components**.

### 1. Backend (FastAPI + Supabase)
- `backend/main.py`: FastAPI app, CORS, lifespan/client setup, routes:
  - `GET /health` — returns ASR endpoint/model status & Supabase connectivity.
  - `POST /api/transcribe-and-extract` — accepts `multipart/form-data` audio file, runs `ffmpeg` 16kHz mono conversion -> `asr.transcribe()` -> `extractor.extract()`, returns transcript + extracted fields + field statuses + warnings.
  - `POST /api/extract` — accepts `{ "transcript": str }` so if the user edits the transcript, they can optionally re-run extraction (or just edit fields directly).
  - `POST /api/reports` — validates & saves human-verified report + original transcript to Supabase.
  - `GET /api/reports` — lists saved reports from Supabase (newest first).
  - `GET /api/reports/{id}` — returns full report details.
- `backend/asr.py`: Audio normalization + open-source ASR inference wrapper.
- `backend/extractor.py`: Deterministic Amharic field extraction + validation rules (`children_count <= household_members_count`, missing-field flags).
- `backend/db.py`: Thin Supabase client wrapper (`supabase` Python SDK or minimal PostgREST `httpx` calls) reading `SUPABASE_URL` and `SUPABASE_KEY` from `.env` (never committed). Single `reports` table in Postgres:
  - `id` (uuid PK, default `gen_random_uuid()`), `household_ref` (text), `visit_date` (text), `household_members_count` (int4 nullable), `children_count` (int4 nullable), `water_sanitation_notes` (text), `additional_observations` (text), `raw_transcript` (text), `edited_transcript` (text), `created_at` (timestamptz, default `now()`).
  - **Privacy:** Store synthetic text fields & transcripts only — never raw audio or real patient PII.

### 2. Frontend (React + Vite + Tailwind + Lucide)
- **Single-page layout with 2 views (New Report | History):**
  1. `NewReportView`: Audio Recorder/Uploader -> Transcript Editor -> Structured Form with `Extracted` / `Missing` / `Check` badges -> `Confirm & Save`.
  2. `HistoryView`: Clean table of saved reports + modal/expandable detail view showing both verified fields and original transcript.
- **Error Handling:** Clear inline alerts for mic permission denied, unsupported audio format, ASR timeout/failure (still allowing manual transcript/form entry so the worker isn't blocked).

---

## E. 4-Person Team Implementation Plan

| Role | Owner | Concrete Tasks | Definition of Done |
|---|---|---|---|
| **1. ASR & Model Lead** | Person A | Verify organizer model ID/license/hardware; build standalone `asr_spike.py`; test 3 Amharic clips; wrap in `backend/asr.py` with 16kHz mono conversion. | Model loads once and transcribes real Amharic `.wav`/`.webm` audio reliably. |
| **2. Extraction & Eval Lead** | Person B | Build `backend/extractor.py` (Amharic number + keyword parser); create 20+ synthetic Amharic test transcripts; run `jiwer` WER/CER + field accuracy eval. | >=20 synthetic extraction cases tested; real WER/CER & field accuracy numbers documented. |
| **3. Backend & Storage Lead** | Person C | Set up Supabase `reports` table + `.env.example`; build `backend/db.py` (Supabase) and `backend/main.py` (FastAPI endpoints, validation, error handling); wire `asr.py` + `extractor.py`. | `curl` / Swagger end-to-end test passes from audio upload to Supabase save & fetch. |
| **4. Frontend & Demo Lead** | Person D | Build minimal React+Vite+Tailwind UI (Recorder/Upload, Editable Transcript, Flagged Form, History); integrate with FastAPI; prepare 5-min demo & README. | Smooth end-to-end browser demo with zero console errors. |

**Critical Path:** Person A's `asr_spike.py` is #1 priority. Do not build UI polish until audio -> Amharic text works end-to-end.

---

## F. Judging Strategy (Aligned to Rubric)

1. **Problem Relevance (25%):** Ground in documented eCHIS dual-reporting (paper + tablet) and Fidel typing friction; explicitly state that HEW interviews are future validation work.
2. **Functional Prototype (25%):** Live 5-minute demo:
   - *Minute 0-1:* Problem & why voice + human verification (not blind AI).
   - *Minute 1-3:* Live recording/upload of synthetic Amharic household visit -> real ASR transcript -> auto-populated form with missing/uncertain flags -> manual correction -> save -> view in History.
   - *Minute 3-4:* Architecture & evaluation (real WER/CER with normalization details, 20-example extraction accuracy, fluent speaker review of >=5 outputs).
   - *Minute 4-5:* Limitations, Responsible AI (Apache 2.0, no PII/cloud leakage, Leyu credit), realistic roadmap.
3. **Use of Permitted Hackathon Resources (20%):** Use **WAXAL** (`amh_asr_v2` / `orm_asr_v2`, CC BY-SA 4.0) for unseen ASR evaluation, document exact dataset/model versions and licenses, and exclude out-of-scope Leyu pretrained models.
4. **Responsible Work (20%):** No fabricated stats, synthetic data only, human-in-the-loop confirmation, explicit disclosure of noise/dialect/number-extraction limitations.
5. **Communication & Tibeb Events Submission (10%):** Clean `README.md` with Problem, Architecture, Setup, Evaluation Results, Limitations, Source Links/Versions/Licenses/Attribution; plus pitch deck, live demo link (if deployed), and backup recording.
