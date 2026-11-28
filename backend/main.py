"""FieldVoice FastAPI — transcribe, extract, human-confirm, persist."""

from __future__ import annotations

import os
from typing import Any, Optional

from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, field_validator

import asr
import db
from chat import answer_report_query
from extractor import extract

load_dotenv()

app = FastAPI(title="FieldVoice API", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ExtractRequest(BaseModel):
    transcript: str = ""


class ChatRequest(BaseModel):
    message: str = ""
    report_id: Optional[str] = None


class ReportCreate(BaseModel):
    household_ref: str = ""
    visit_date: str = ""
    household_members_count: Optional[int] = None
    children_count: Optional[int] = None
    water_sanitation_notes: str = ""
    additional_observations: str = ""
    raw_transcript: str = ""
    edited_transcript: str = ""

    @field_validator("household_members_count", "children_count")
    @classmethod
    def non_negative(cls, v: Optional[int]) -> Optional[int]:
        if v is not None and v < 0:
            raise ValueError("counts must be >= 0")
        return v


@app.get("/health")
async def health() -> dict[str, Any]:
    endpoint = bool(os.getenv("ASR_ENDPOINT_URL", "").strip())
    hf = bool(
        os.getenv("HF_TOKEN", "").strip()
        or os.getenv("HUGGING_FACE_HUB_TOKEN", "").strip()
    )
    return {
        "status": "ok",
        "asr_configured": asr.asr_configured(),
        "asr_provider": "endpoint" if endpoint else ("huggingface" if hf else None),
        "supabase_configured": db.supabase_configured(),
    }


@app.post("/api/transcribe-and-extract")
async def transcribe_and_extract(
    file: UploadFile = File(...),
    lang: str = Form("amh_Ethi"),
) -> dict[str, Any]:
    try:
        result = await asr.transcribe_upload(file.file, file.filename or "audio.webm", lang=lang)
    except asr.AsrUnavailableError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except asr.AsrError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    extracted = extract(result["transcript"])
    return {
        "raw_transcript": result["transcript"],
        "fields": extracted["fields"],
        "field_status": extracted["field_status"],
        "warnings": extracted["warnings"],
        "latency_sec": result.get("latency_sec"),
        "duration_sec": result.get("duration_sec"),
        "model_id": result.get("model_id"),
        "language": result.get("language"),
    }


@app.post("/api/extract")
async def extract_only(body: ExtractRequest) -> dict[str, Any]:
    extracted = extract(body.transcript or "")
    return {
        "fields": extracted["fields"],
        "field_status": extracted["field_status"],
        "warnings": extracted["warnings"],
    }


@app.post("/api/reports")
async def create_report(body: ReportCreate) -> dict[str, Any]:
    if not db.supabase_configured():
        raise HTTPException(
            status_code=503,
            detail="Supabase is not configured. Set SUPABASE_URL and SUPABASE_KEY.",
        )

    members = body.household_members_count
    children = body.children_count
    if members is not None and children is not None and children > members:
        # Allow save (human confirmed) but surface a soft warning in response later
        pass

    payload = {
        "household_ref": body.household_ref or "",
        "visit_date": body.visit_date or "",
        "household_members_count": members,
        "children_count": children,
        "water_sanitation_notes": body.water_sanitation_notes or "",
        "additional_observations": body.additional_observations or "",
        "raw_transcript": body.raw_transcript or "",
        "edited_transcript": body.edited_transcript or body.raw_transcript or "",
    }
    try:
        saved = await db.insert_report(payload)
    except db.DbConfigError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except db.DbError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    return saved


@app.get("/api/reports")
async def list_reports(limit: int = 50) -> list[dict[str, Any]]:
    if not db.supabase_configured():
        raise HTTPException(
            status_code=503,
            detail="Supabase is not configured. Set SUPABASE_URL and SUPABASE_KEY.",
        )
    try:
        return await db.list_reports(limit=limit)
    except db.DbConfigError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except db.DbError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


@app.get("/api/reports/{report_id}")
async def get_report(report_id: str) -> dict[str, Any]:
    if not db.supabase_configured():
        raise HTTPException(
            status_code=503,
            detail="Supabase is not configured. Set SUPABASE_URL and SUPABASE_KEY.",
        )
    try:
        row = await db.get_report(report_id)
    except db.DbConfigError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except db.DbError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    if row is None:
        raise HTTPException(status_code=404, detail="Report not found")
    return row


@app.post("/api/chat")
async def chat_reports(body: ChatRequest) -> dict[str, Any]:
    if not db.supabase_configured():
        raise HTTPException(
            status_code=503,
            detail="Supabase is not configured. Set SUPABASE_URL and SUPABASE_KEY.",
        )
    try:
        if body.report_id:
            row = await db.get_report(body.report_id)
            if row is None:
                raise HTTPException(status_code=404, detail="Report not found")
            reports = [row]
        else:
            reports = await db.list_reports(limit=100)
    except db.DbConfigError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except db.DbError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    return answer_report_query(body.message, reports)
