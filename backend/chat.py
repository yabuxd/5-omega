"""Deterministic, zero-hallucination Amharic report Q&A helper over Supabase reports."""

from __future__ import annotations

import re
from typing import Any

_FIELD_LABELS_AM = {
    "household_ref": "የቤት ቁጥር",
    "members": "የቤተሰብ አባላት",
    "children": "ልጆች",
    "water_sanitation": "ውሃ እና ንጽህና",
}


def _format_report_full_am(r: dict[str, Any]) -> str:
    ref = r.get("household_ref") or "ቁጥር የለውም"
    members = r.get("household_members_count")
    children = r.get("children_count")
    lines = [
        f"• {ref} (ቀን: {r.get('visit_date') or '—'})",
        f"  - የቤተሰብ አባላት: {members if members is not None else 'አልተሞላም'} | ልጆች: {children if children is not None else 'አልተሞላም'}",
        f"  - ውሃ እና ንጽህና: {r.get('water_sanitation_notes') or 'አልተሞላም'}",
    ]
    if r.get("additional_observations"):
        lines.append(f"  - ተጨማሪ ማስታወሻ: {r['additional_observations']}")
    transcript = r.get("edited_transcript") or r.get("raw_transcript")
    if transcript:
        lines.append(f"  - ዋና ጽሑፍ: {transcript}")
    return "\n".join(lines)


def _missing_fields(r: dict[str, Any]) -> list[str]:
    missing = []
    if not (r.get("household_ref") or "").strip():
        missing.append(_FIELD_LABELS_AM["household_ref"])
    if r.get("household_members_count") is None:
        missing.append(_FIELD_LABELS_AM["members"])
    if r.get("children_count") is None:
        missing.append(_FIELD_LABELS_AM["children"])
    if not (r.get("water_sanitation_notes") or "").strip():
        missing.append(_FIELD_LABELS_AM["water_sanitation"])
    return missing


def answer_report_query(
    question: str,
    reports: list[dict[str, Any]],
) -> dict[str, Any]:
    q = (question or "").strip()
    ql = q.lower()

    if not reports:
        return {
            "answer": "እስካሁን በSupabase የተቀመጠ ሪፖርት የለም። መጀመሪያ የቤተሰብ ሪፖርት ያስቀምጡ፣ ከዚያ እዚህ መጠየቅ ይችላሉ።",
            "matched_reports": [],
        }

    # 1. Specific household reference match (e.g. HH-1042 or 1042)
    ref_match = re.search(r"(?:hh[-\s]*)?(\d{1,6})", ql)
    if (
        ref_match
        and any(k in ql for k in ("hh", "house", "report", "detail", "all", "everything", "show", "info", "ቁጥር", "መረጃ", "ቤት", "አሳይ"))
    ) or (ref_match and len(ql.split()) <= 3):
        num = ref_match.group(1)
        hits = [r for r in reports if num in (r.get("household_ref") or "").lower()]
        if hits:
            body = "\n\n".join(_format_report_full_am(r) for r in hits)
            return {
                "answer": f"'{num}' የሚለውን የሚያሟሉ {len(hits)} ሪፖርት(ቶች) ተገኝተዋል:\n\n{body}",
                "matched_reports": hits,
            }

    # 2. Missing / incomplete fields check
    if any(k in ql for k in ("missing", "incomplete", "empty", "flag", "gap", "check", "የጎደለ", "የጎደሉ", "ያልተሟላ", "ባዶ")):
        hits = [r for r in reports if _missing_fields(r)]
        if not hits:
            return {
                "answer": f"ሁሉም {len(reports)} የተቀመጡ ሪፖርቶች ዋና ዋና መረጃዎቻቸው ተሞልተዋል።",
                "matched_reports": [],
            }
        lines = [
            f"• {r.get('household_ref') or 'ቁጥር የለውም'} — የጎደለ: {', '.join(_missing_fields(r))}"
            for r in hits
        ]
        return {
            "answer": f"ከ{len(reports)} ሪፖርቶች ውስጥ {len(hits)} ሪፖርት(ቶች) ያልተሟላ መረጃ አላቸው:\n" + "\n".join(lines),
            "matched_reports": hits,
        }

    # 3. Water & sanitation focus
    if any(k in ql for k in ("water", "sanitation", "latrine", "toilet", "hygiene", "ውሃ", "ሽንት", "መጸዳጃ", "ንጽህና", "ቆሻሻ")):
        hits = [r for r in reports if (r.get("water_sanitation_notes") or "").strip()]
        if not hits:
            return {
                "answer": "በተቀመጡት ሪፖርቶች ውስጥ ስለ ውሃ እና ንጽህና የተመዘገበ መረጃ የለም።",
                "matched_reports": [],
            }
        lines = [
            f"• {r.get('household_ref') or 'ቁጥር የለውም'}: {r['water_sanitation_notes']}"
            for r in hits
        ]
        return {
            "answer": f"ከ{len(hits)} ሪፖርት(ቶች) የተገኘ የውሃ እና ንጽህና መረጃ:\n" + "\n".join(lines),
            "matched_reports": hits,
        }

    # 4. Summary / totals / counts
    if any(k in ql for k in ("summary", "summarize", "total", "how many", "count", "stat", "አጠቃልል", "ማጠቃለያ", "ጠቅላላ", "ስንት")):
        total_members = sum(r["household_members_count"] for r in reports if r.get("household_members_count") is not None)
        total_children = sum(r["children_count"] for r in reports if r.get("children_count") is not None)
        incomplete = sum(1 for r in reports if _missing_fields(r))
        return {
            "answer": (
                f"የ{len(reports)} የተቀመጡ ሪፖርቶች ማጠቃለያ:\n"
                f"• ጠቅላላ የተመዘገቡ የቤተሰብ አባላት: {total_members}\n"
                f"• ጠቅላላ የተመዘገቡ ልጆች: {total_children}\n"
                f"• ያልተሟላ መረጃ ያላቸው ሪፖርቶች: {incomplete}"
            ),
            "matched_reports": reports[:5],
        }

    # 5. Full details / "everything" / "all"
    if any(k in ql for k in ("everything", "all report", "full", "enclosed", "list all", "show all", "ሁሉንም", "ሙሉ", "ዝርዝር")):
        shown = reports[:10]
        body = "\n\n".join(_format_report_full_am(r) for r in shown)
        extra = f"\n\n(ከ{len(reports)} ሪፖርቶች ውስጥ የቅርብ ጊዜ {len(shown)} ብቻ ታይተዋል።)" if len(reports) > 10 else ""
        return {
            "answer": f"በተቀመጡት ሪፖርቶች ውስጥ ያለው ሙሉ መረጃ:\n\n{body}{extra}",
            "matched_reports": shown,
        }

    # 6. General keyword search across all fields & transcripts
    tokens = [t for t in re.split(r"\s+", ql) if len(t) >= 2]
    hits = []
    for r in reports:
        blob = " ".join(
            str(r.get(k) or "")
            for k in (
                "household_ref",
                "visit_date",
                "water_sanitation_notes",
                "additional_observations",
                "edited_transcript",
                "raw_transcript",
            )
        ).lower()
        if tokens and any(t in blob for t in tokens):
            hits.append(r)

    if hits:
        shown = hits[:5]
        body = "\n\n".join(_format_report_full_am(r) for r in shown)
        return {
            "answer": f"\"{q}\" ከሚለው ጋር የሚዛመዱ {len(hits)} ሪፖርት(ቶች) ተገኝተዋል:\n\n{body}",
            "matched_reports": shown,
        }

    return {
        "answer": (
            f"ከ{len(reports)} ሪፖርቶች ውስጥ \"{q}\" የሚለውን የሚያሟላ መረጃ አልተገኘም።\n"
            "እነዚህን በመጠየቅ ይሞክሩ:\n"
            "• \"ሁሉንም ሪፖርቶች አጠቃልል\"\n"
            "• \"ሁሉንም ሪፖርቶች ሙሉ ዝርዝር አሳይ\"\n"
            "• \"የጎደሉ መረጃዎች ያላቸው ሪፖርቶች የትኞቹ ናቸው?\"\n"
            "• \"ስለ ውሃ እና ንጽህና የተመዘገቡትን አሳይ\"\n"
            "• \"የቤት ቁጥር 1042 ሙሉ መረጃ\""
        ),
        "matched_reports": [],
    }
