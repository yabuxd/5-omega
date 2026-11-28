# FieldVoice — Agent Operating Rules (`agent.md`)

All AI assistants and contributors working in this repository MUST follow these rules strictly.

## 1. Git & Branching Discipline
- **`main` is protected and clean.** Never commit directly to `main`.
- Do all work on a dedicated feature/docs branch (e.g., `docs/planning-and-setup`, `feat/asr-spike`, `feat/mvp-app`).
- **Never merge into `main` without explicit user confirmation.** Always ask the user to confirm before merging or pushing to `main`.

## 2. Minimalism & High Performance
- **Minimum viable code:** Prefer the simplest, smallest implementation that solves the problem cleanly. Do not add abstractions, frameworks, or boilerplate unless strictly required.
- **No unnecessary dependencies:** Keep `requirements.txt` / `package.json` lean.
- **Optimal performance:** Avoid redundant re-renders, blocking I/O on async endpoints, or loading models repeatedly per request (load ASR model once at startup / singleton).
- **No scope creep:** Stick strictly to the MVP workflow (`record/upload -> transcribe -> extract -> human review/edit -> save -> view history`). Do not add auth, GPS, analytics, diagnosis, or multi-language UI.

## 3. Step-by-Step Documentation
- Log every meaningful step, decision, and command outcome in `docs/STEP_LOG.md`.
- Keep entries factual, concise, and timestamped.

## 4. Engineering & Hackathon Guardrails
- **Inference first:** Verify the organizer-provided open ASR model (identity, license, Amharic support, audio format, hardware needs, inference speed) before building the full UI.
- **Separate ASR from Extraction:** Never treat successful transcription as successful structured extraction. Keep ASR and field extraction as distinct, testable modules.
- **No hallucinated data:** Never invent missing form fields. Leave unmentioned fields blank/null and flag them as missing/uncertain.
- **Human-in-the-loop:** Every report must be reviewable and editable by the user before saving. Preserve the raw ASR transcript alongside structured fields.
- **Responsible AI & Privacy:**
  - Never commit model weights, datasets, or real patient/household data to GitHub.
  - Never send raw audio or speaker IDs to third-party commercial AI APIs.
  - Use synthetic household data only for demos and tests.
  - Never fabricate evaluation metrics (WER, CER, extraction accuracy) or user research.
- **License:** All original code in this repo is licensed under Apache 2.0 (`LICENSE`). Credit Leyu and all model/dataset providers explicitly.
