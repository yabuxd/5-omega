"""Unit tests for the deterministic Amharic household-visit field extractor."""

from __future__ import annotations

import sys
import unittest
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from extractor import extract  # noqa: E402


class ExtractorTests(unittest.TestCase):
    def test_extracts_standard_amharic_visit(self) -> None:
        transcript = "ቤት ቁጥር 1042። የቤተሰብ አባላት አምስት ናቸው። ልጆች ሁለት አሉ። ውሃ ከቧንቧ ይገኛል እና ሽንት ቤት አለ።"
        result = extract(transcript)
        fields = result["fields"]
        status = result["field_status"]

        self.assertEqual(fields["household_ref"], "HH-1042")
        self.assertEqual(fields["household_members_count"], 5)
        self.assertEqual(fields["children_count"], 2)
        self.assertIn("ውሃ", fields["water_sanitation_notes"])
        self.assertEqual(status["household_ref"], "extracted")
        self.assertEqual(status["household_members_count"], "extracted")
        self.assertEqual(status["children_count"], "extracted")

    def test_zero_children_is_preserved_not_missing(self) -> None:
        transcript = "ቤት ቁጥር 200። የቤተሰብ አባላት 2 ናቸው። ልጆች ዜሮ አሉ።"
        result = extract(transcript)
        self.assertEqual(result["fields"]["children_count"], 0)
        self.assertEqual(result["field_status"]["children_count"], "extracted")

    def test_missing_fields_are_never_invented(self) -> None:
        transcript = "ቤት ቁጥር 901። ውሃ አቅርቦት ተቋርጧል።"
        result = extract(transcript)
        fields = result["fields"]
        status = result["field_status"]

        self.assertEqual(fields["household_ref"], "HH-901")
        self.assertIsNone(fields["household_members_count"])
        self.assertIsNone(fields["children_count"])
        self.assertEqual(status["household_members_count"], "missing")
        self.assertEqual(status["children_count"], "missing")

    def test_empty_transcript_returns_all_missing(self) -> None:
        result = extract("")
        self.assertIsNone(result["fields"]["household_members_count"])
        self.assertEqual(result["field_status"]["household_ref"], "missing")
        self.assertEqual(result["warnings"], [])


if __name__ == "__main__":
    unittest.main()
