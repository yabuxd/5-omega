"""Unit tests for the deterministic Amharic report Q&A helper."""

from __future__ import annotations

import sys
import unittest
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from chat import answer_report_query  # noqa: E402

SAMPLE_REPORTS = [
    {
        "id": "r1",
        "household_ref": "HH-1042",
        "visit_date": "2026-11-28",
        "household_members_count": 5,
        "children_count": 2,
        "water_sanitation_notes": "ውሃ ከቧንቧ ይገኛል",
        "additional_observations": "",
        "edited_transcript": "ቤት ቁጥር 1042። የቤተሰብ አባላት አምስት ናቸው።",
    },
    {
        "id": "r2",
        "household_ref": "HH-901",
        "visit_date": "2026-11-28",
        "household_members_count": None,
        "children_count": None,
        "water_sanitation_notes": "ውሃ ተቋርጧል",
        "additional_observations": "",
        "edited_transcript": "ቤት ቁጥር 901። ውሃ ተቋርጧል።",
    },
]


class ChatTests(unittest.TestCase):
    def test_empty_reports_returns_prompt(self) -> None:
        res = answer_report_query("ማጠቃለያ", [])
        self.assertEqual(res["matched_reports"], [])
        self.assertIn("Supabase", res["answer"])

    def test_household_ref_lookup(self) -> None:
        res = answer_report_query("HH-1042", SAMPLE_REPORTS)
        self.assertEqual(len(res["matched_reports"]), 1)
        self.assertEqual(res["matched_reports"][0]["id"], "r1")

    def test_missing_fields_query(self) -> None:
        res = answer_report_query("የጎደለ መረጃ አለ?", SAMPLE_REPORTS)
        self.assertEqual(len(res["matched_reports"]), 1)
        self.assertEqual(res["matched_reports"][0]["id"], "r2")

    def test_summary_totals(self) -> None:
        res = answer_report_query("አጠቃልል", SAMPLE_REPORTS)
        self.assertIn("5", res["answer"])
        self.assertIn("2", res["answer"])

    def test_unknown_query_returns_no_info(self) -> None:
        res = answer_report_query("xyzzy_unknown_term", SAMPLE_REPORTS)
        self.assertEqual(res["answer"], "ይህ መረጃ የለኝም።")
        self.assertEqual(res["matched_reports"], [])


if __name__ == "__main__":
    unittest.main()
