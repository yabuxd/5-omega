"""Integration smoke tests for the FastAPI backend endpoints and schemas."""

from __future__ import annotations

import sys
import unittest
from pathlib import Path
from typing import Any, Coroutine
from unittest.mock import AsyncMock, patch

from fastapi import HTTPException
from pydantic import ValidationError

BACKEND_DIR = Path(__file__).resolve().parent.parent / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

import main  # noqa: E402


def _run_sync(coro: Coroutine[Any, Any, Any]) -> Any:
    """Drive an async coroutine without creating a Windows loopback socketpair."""
    try:
        coro.send(None)
    except StopIteration as exc:
        return exc.value
    finally:
        coro.close()
    raise AssertionError("Coroutine yielded unexpectedly; ensure async I/O is mocked")


class ApiTests(unittest.TestCase):
    def test_routes_are_registered(self) -> None:
        paths = {route.path for route in main.app.routes}
        self.assertTrue(
            {
                "/health",
                "/api/transcribe-and-extract",
                "/api/extract",
                "/api/reports",
                "/api/reports/{report_id}",
                "/api/chat",
            }.issubset(paths)
        )

    def test_health_endpoint(self) -> None:
        body = _run_sync(main.health())
        self.assertEqual(body["status"], "ok")
        self.assertIn("asr_configured", body)
        self.assertIn("supabase_configured", body)

    def test_extract_endpoint(self) -> None:
        body = _run_sync(
            main.extract_only(
                main.ExtractRequest(transcript="ቤት ቁጥር 1042። የቤተሰብ አባላት አምስት ናቸው።")
            )
        )
        self.assertEqual(body["fields"]["household_ref"], "HH-1042")
        self.assertEqual(body["fields"]["household_members_count"], 5)

    def test_create_report_rejects_negative_counts(self) -> None:
        with self.assertRaises(ValidationError):
            main.ReportCreate(household_ref="HH-1", household_members_count=-1)

    @patch("db.supabase_configured", return_value=True)
    @patch("db.insert_report", new_callable=AsyncMock)
    def test_create_report_persists_when_configured(
        self, mock_insert: AsyncMock, _mock_cfg: object
    ) -> None:
        mock_insert.return_value = {"id": "abc-123", "household_ref": "HH-1042"}
        body = _run_sync(
            main.create_report(
                main.ReportCreate(
                    household_ref="HH-1042",
                    household_members_count=5,
                    children_count=2,
                    raw_transcript="test",
                )
            )
        )
        self.assertEqual(body["id"], "abc-123")
        mock_insert.assert_awaited_once()

    @patch("db.supabase_configured", return_value=False)
    def test_list_reports_returns_503_when_unconfigured(self, _mock_cfg: object) -> None:
        with self.assertRaises(HTTPException) as ctx:
            _run_sync(main.list_reports(limit=50))
        self.assertEqual(ctx.exception.status_code, 503)

    @patch("db.supabase_configured", return_value=True)
    @patch("db.list_reports", new_callable=AsyncMock)
    def test_chat_endpoint_uses_saved_reports(
        self, mock_list: AsyncMock, _mock_cfg: object
    ) -> None:
        mock_list.return_value = [
            {
                "id": "r1",
                "household_ref": "HH-1042",
                "household_members_count": 4,
                "children_count": 1,
                "water_sanitation_notes": "Clean tap water",
            }
        ]
        body = _run_sync(main.chat_reports(main.ChatRequest(message="HH-1042")))
        self.assertEqual(len(body["matched_reports"]), 1)


if __name__ == "__main__":
    unittest.main()
