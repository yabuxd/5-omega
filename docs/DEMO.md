# FieldVoice — 5-minute demo script

## Before you start (T−10 min)

1. Start Colab GPU + `asr_service` (`docs` → [asr_service/colab_setup.md](../asr_service/colab_setup.md)).
2. Put the tunnel URL in `backend/.env` as `ASR_ENDPOINT_URL`.
3. Confirm Supabase `reports` table exists (`backend/schema.sql`) and keys are in `.env`.
4. Local:

```bash
cd backend
..\ .venv\Scripts\activate   # or your venv
uvicorn main:app --reload --port 8000

cd ../frontend
npm run dev
```

5. Capture a **backup screen recording** in case cellular drops.

## Minute 0–1 — Problem

- HEWs face eCHIS dual reporting (paper family folder + tablet) and Fidel typing friction.
- FieldVoice hypothesis: Amharic voice → structured fields with **mandatory human verification**.
- Do **not** invent time-saved percentages.

## Minute 1–3 — Live flow

1. Splash → Get Started.
2. Record ~15s synthetic Amharic household visit **or** Upload Audio.
3. Show transcript + Extracted / Missing / Check badges.
4. Edit one field intentionally → **Save Report**.
5. History → open the saved row (transcript + fields).

**If ASR is down:** use Paste Transcript fallback — still a valid demo of extraction + human confirm + persistence.

## Minute 3–4 — Architecture & eval

- Pipeline: browser → FastAPI → remote `SaarAI/Amharic-ASR-v3` → deterministic extractor → Supabase.
- Extraction: 22 synthetic cases, **0% invented fields**, field accuracy 1.0 (see README).
- ASR WER/CER: only quote numbers after `python eval/eval_asr.py` against WAXAL.

## Minute 4–5 — Responsible AI & roadmap

- Apache 2.0 code; SaarAI Amharic-ASR-v3 (CC-BY-4.0); WAXAL CC BY-SA 4.0; Leyu/hackathon credit.
- Limitations: noise, dialect, number words, speaking sensitive details aloud.
- Roadmap: offline path, HEW usability validation, stronger ASR eval coverage.
