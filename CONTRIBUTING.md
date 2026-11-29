# Contributing to FieldVoice

Thank you for contributing to FieldVoice! Please follow these guidelines to keep the repository clean, reliable, and aligned with our Responsible AI rules.

## 1. Local Setup

1. Fork and clone the repository.
2. Copy environment templates:
   ```bash
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   ```
3. Install backend (including dev tools) and frontend dependencies:
   ```bash
   python -m venv .venv
   # Windows: .venv\Scripts\activate
   # macOS/Linux: source .venv/bin/activate
   pip install -r backend/requirements-dev.txt
   cd frontend && npm install && cd ..
   ```

## 2. Branch Naming & Commit Style

- Never commit directly to `main`. Create a feature or fix branch:
  - `feat/<short-name>`
  - `fix/<short-name>`
  - `docs/<short-name>`
  - `chore/<short-name>`
- Use [Conventional Commits](https://www.conventionalcommits.org/):
  - `feat: ...`, `fix: ...`, `docs: ...`, `chore: ...`, `refactor: ...`, `test: ...`

## 3. Checks Before Opening a PR

Run all checks locally before pushing:

```bash
# Backend unit & API tests
python -m unittest discover -s tests -v

# Extraction regression suite
python eval/eval_extraction.py

# Frontend lint & production build
cd frontend && npm run lint && npm run build
```

## 4. Responsible AI & Privacy Rules

- Never commit `.env` files, API keys, audio recordings, model weights, or real patient/household data.
- Use synthetic Amharic household data only in tests and demos.
- Do not fabricate evaluation metrics.
