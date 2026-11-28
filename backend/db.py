"""Thin Supabase PostgREST client for the reports table (httpx, no ORM)."""

from __future__ import annotations

import os
from typing import Any

import httpx


class DbConfigError(Exception):
    pass


class DbError(Exception):
    pass


def supabase_configured() -> bool:
    return bool(os.getenv("SUPABASE_URL", "").strip()) and bool(
        os.getenv("SUPABASE_KEY", "").strip()
    )


def _headers() -> dict[str, str]:
    key = os.getenv("SUPABASE_KEY", "").strip()
    if not key:
        raise DbConfigError("SUPABASE_KEY is not set")
    return {
        "apikey": key,
        "Authorization": f"Bearer {key}",
        "Content-Type": "application/json",
        "Prefer": "return=representation",
    }


def _base_url() -> str:
    url = os.getenv("SUPABASE_URL", "").strip().rstrip("/")
    if not url:
        raise DbConfigError("SUPABASE_URL is not set")
    return f"{url}/rest/v1/reports"


async def insert_report(data: dict[str, Any]) -> dict[str, Any]:
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(_base_url(), headers=_headers(), json=data)
    except httpx.HTTPError as exc:
        raise DbError(f"Supabase insert failed: {exc}") from exc
    if resp.status_code >= 400:
        raise DbError(f"Supabase insert {resp.status_code}: {resp.text[:400]}")
    rows = resp.json()
    if isinstance(rows, list) and rows:
        return rows[0]
    if isinstance(rows, dict):
        return rows
    raise DbError("Supabase insert returned empty body")


async def list_reports(limit: int = 50) -> list[dict[str, Any]]:
    limit = max(1, min(int(limit), 100))
    params = {
        "select": "*",
        "order": "created_at.desc",
        "limit": str(limit),
    }
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.get(_base_url(), headers=_headers(), params=params)
    except httpx.HTTPError as exc:
        raise DbError(f"Supabase list failed: {exc}") from exc
    if resp.status_code >= 400:
        raise DbError(f"Supabase list {resp.status_code}: {resp.text[:400]}")
    data = resp.json()
    return data if isinstance(data, list) else []


async def get_report(report_id: str) -> dict[str, Any] | None:
    params = {"select": "*", "id": f"eq.{report_id}", "limit": "1"}
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.get(_base_url(), headers=_headers(), params=params)
    except httpx.HTTPError as exc:
        raise DbError(f"Supabase get failed: {exc}") from exc
    if resp.status_code >= 400:
        raise DbError(f"Supabase get {resp.status_code}: {resp.text[:400]}")
    rows = resp.json()
    if isinstance(rows, list) and rows:
        return rows[0]
    return None
