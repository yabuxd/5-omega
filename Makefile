.PHONY: install dev-backend dev-frontend build lint test eval

install:
	python -m pip install -r backend/requirements-dev.txt
	cd frontend && npm install

dev-backend:
	cd backend && uvicorn main:app --reload --port 8000

dev-frontend:
	cd frontend && npm run dev

build:
	cd frontend && npm run build

lint:
	cd frontend && npm run lint
	python -m ruff check backend asr_service eval scripts tests

test:
	python -m pytest

eval:
	python eval/eval_extraction.py
