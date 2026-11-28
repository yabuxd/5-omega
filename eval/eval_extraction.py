"""Evaluate deterministic extractor against synthetic Amharic cases."""

from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))

from extractor import extract  # noqa: E402


def _ok_equals(actual, expected) -> bool:
    return actual == expected


def run_cases(cases: list[dict]) -> dict:
    per_field = {
        "household_ref": {"correct": 0, "total": 0},
        "household_members_count": {"correct": 0, "total": 0},
        "children_count": {"correct": 0, "total": 0},
        "visit_date": {"correct": 0, "total": 0},
    }
    invented = 0
    invent_checks = 0
    failures: list[dict] = []

    for case in cases:
        result = extract(case["transcript"])
        fields = result["fields"]
        expected = case["expected"]
        case_fail: list[str] = []

        for key in (
            "household_ref",
            "household_members_count",
            "children_count",
            "visit_date",
        ):
            if key not in expected:
                continue
            per_field[key]["total"] += 1
            if _ok_equals(fields.get(key), expected[key]):
                per_field[key]["correct"] += 1
            else:
                case_fail.append(
                    f"{key}: got {fields.get(key)!r} expected {expected[key]!r}"
                )

        for needle in expected.get("water_sanitation_notes_contains", []):
            notes = fields.get("water_sanitation_notes") or ""
            if needle not in notes:
                case_fail.append(f"water notes missing {needle!r}")

        for needle in expected.get("additional_observations_contains", []):
            obs = fields.get("additional_observations") or ""
            if needle not in obs:
                case_fail.append(f"observations missing {needle!r}")

        warn_sub = expected.get("expect_warning_substring")
        if warn_sub:
            joined = " ".join(result.get("warnings") or [])
            if warn_sub.lower() not in joined.lower():
                case_fail.append(f"missing warning containing {warn_sub!r}")

        if expected.get("must_not_invent_counts"):
            invent_checks += 1
            if fields.get("household_members_count") is not None:
                invented += 1
                case_fail.append("invented household_members_count")
            if fields.get("children_count") is not None:
                invented += 1
                case_fail.append("invented children_count")
            if fields.get("household_ref") is not None:
                invented += 1
                case_fail.append("invented household_ref")

        if case_fail:
            failures.append({"id": case["id"], "errors": case_fail})

    accuracy = {
        k: (round(v["correct"] / v["total"], 3) if v["total"] else None)
        for k, v in per_field.items()
    }
    invent_rate = round(invented / invent_checks, 3) if invent_checks else 0.0

    return {
        "n_cases": len(cases),
        "field_accuracy": accuracy,
        "field_totals": per_field,
        "invented_field_rate": invent_rate,
        "n_failures": len(failures),
        "failures": failures,
    }


def main() -> int:
    path = Path(__file__).with_name("synthetic_cases.json")
    cases = json.loads(path.read_text(encoding="utf-8"))
    report = run_cases(cases)
    print(json.dumps(report, ensure_ascii=False, indent=2))
    # Fail CI-style only on invented fields or >50% case failures
    if report["invented_field_rate"] > 0:
        return 1
    if report["n_failures"] > len(cases) // 2:
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
