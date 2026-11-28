"""Deterministic Amharic household-visit field extractor (zero hallucination)."""

from __future__ import annotations

import re
from datetime import date
from typing import Any

FieldStatus = str  # extracted | missing | uncertain | defaulted

AMHARIC_ONES = {
    "ዜሮ": 0,
    "አንድ": 1,
    "ሁለት": 2,
    "ሦስት": 3,
    "ሶስት": 3,
    "አራት": 4,
    "አምስት": 5,
    "ስድስት": 6,
    "ሰባት": 7,
    "ስምንት": 8,
    "ዘጠኝ": 9,
}
AMHARIC_TENS = {
    "አስር": 10,
    "ሃያ": 20,
    "ሀያ": 20,
    "ሰላሳ": 30,
    "አርባ": 40,
    "ሃምሳ": 50,
    "ሀምሳ": 50,
    "ስልሳ": 60,
    "ሰባ": 70,
    "ሰማንያ": 80,
    "ዘጠና": 90,
}
ETHIOPIC_NUMERALS = {
    "፩": 1,
    "፪": 2,
    "፫": 3,
    "፬": 4,
    "፭": 5,
    "፮": 6,
    "፯": 7,
    "፰": 8,
    "፱": 9,
    "፲": 10,
    "፳": 20,
    "፴": 30,
    "፵": 40,
    "፶": 50,
}

MEMBER_CUES = [
    "የቤተሰብ አባላት",
    "ቤተሰብ አባላት",
    "አባላት",
    "ቤተሰብ",
    "ሰዎች",
    "አባል",
]
CHILDREN_CUES = ["ልጆች", "ህጻናት", "ሕጻናት", "ልጅ"]
HOUSEHOLD_REF_CUES = ["ቤት ቁጥር", "የቤት ቁጥር", "መለያ", "ቤተሰብ ቁጥር", "HH"]
SANITATION_CUES = ["ውሃ", "ሽንት ቤት", "መጸዳጃ", "ንጽህና", "ቆሻሻ", "ጉድጓድ", "ቧንቧ"]
VISIT_DATE_CUES = ["ቀን", "ዛሬ", "ትናንት"]


def _normalize_spaces(text: str) -> str:
    return re.sub(r"\s+", " ", (text or "").strip())


def _parse_amharic_number_token(token: str) -> int | None:
    t = token.strip("።፣፤፥፦፧፨,. ")
    if not t:
        return None
    if t.isdigit():
        return int(t)
    if t in ETHIOPIC_NUMERALS:
        return ETHIOPIC_NUMERALS[t]
    if t in AMHARIC_ONES:
        return AMHARIC_ONES[t]
    if t in AMHARIC_TENS:
        return AMHARIC_TENS[t]
    # Compound: ሃያ አምስት / አስራ ሁለት style
    parts = t.replace("-", " ").split()
    if len(parts) >= 2:
        total = 0
        matched = False
        for p in parts:
            if p in AMHARIC_TENS:
                total += AMHARIC_TENS[p]
                matched = True
            elif p in AMHARIC_ONES:
                total += AMHARIC_ONES[p]
                matched = True
            elif p == "አስራ":  # teen prefix
                total += 10
                matched = True
            elif p.isdigit():
                total += int(p)
                matched = True
            else:
                return None
        return total if matched else None
    if t.startswith("አስራ") and len(t) > 3:
        rest = t[3:]
        if rest in AMHARIC_ONES:
            return 10 + AMHARIC_ONES[rest]
    return None


def _first_number_in_span(span: str) -> int | None:
    """Prefer the first number-like token/phrase in a short span after a cue."""
    if not span:
        return None
    # Arabic digits first
    dm = re.search(r"\d+", span)
    digit_pos = dm.start() if dm else None
    # Ethiopic numeral
    eth_pos = None
    eth_val = None
    for i, ch in enumerate(span):
        if ch in ETHIOPIC_NUMERALS:
            eth_pos = i
            eth_val = ETHIOPIC_NUMERALS[ch]
            break
    # Amharic word phrase (up to two tokens)
    # Longest-first so ሰባት beats ሰባ, ስምንት beats partials, etc.
    word_re = re.compile(
        r"(አስራ\s+(?:አንድ|ሁለት|ሦስት|ሶስት|አራት|አምስት|ስድስት|ሰባት|ስምንት|ዘጠኝ)|"
        r"(?:ሃያ|ሀያ|ሰላሳ|አርባ|ሃምሳ|ሀምሳ|ስልሳ|ሰማንያ|ዘጠና)(?:\s+(?:አንድ|ሁለት|ሦስት|ሶስት|አራት|አምስት|ስድስት|ሰባት|ስምንት|ዘጠኝ))?|"
        r"ሰባት|ስምንት|ዘጠኝ|አምስት|ስድስት|ሦስት|ሶስት|ሁለት|አራት|አንድ|አስር|ሰባ|ዜሮ)"
    )
    wm = word_re.search(span)
    word_pos = wm.start() if wm else None

    candidates: list[tuple[int, int]] = []
    if digit_pos is not None and dm is not None:
        candidates.append((digit_pos, int(dm.group())))
    if eth_pos is not None and eth_val is not None:
        candidates.append((eth_pos, eth_val))
    if word_pos is not None and wm is not None:
        val = _parse_amharic_number_token(wm.group(0))
        if val is not None:
            candidates.append((word_pos, val))
    if not candidates:
        return None
    candidates.sort(key=lambda x: x[0])
    return candidates[0][1]


def _find_numbers_near(text: str, cues: list[str], window: int = 48) -> list[int]:
    found: list[int] = []
    # Longer cues first so "የቤተሰብ አባላት" wins over "አባላት"
    for cue in sorted(cues, key=len, reverse=True):
        start = 0
        while True:
            idx = text.find(cue, start)
            if idx < 0:
                break
            after = text[idx + len(cue) : idx + len(cue) + window]
            val = _first_number_in_span(after)
            if val is not None:
                found.append(val)
            start = idx + len(cue)
    seen: set[int] = set()
    ordered: list[int] = []
    for n in found:
        if n not in seen:
            seen.add(n)
            ordered.append(n)
    return ordered


def _extract_household_ref(text: str) -> str | None:
    # HH-1042 / HH 308 style
    m = re.search(r"\bHH[-\s]?(\d{1,6})\b", text, flags=re.IGNORECASE)
    if m:
        return f"HH-{m.group(1)}"
    for cue in sorted(HOUSEHOLD_REF_CUES, key=len, reverse=True):
        idx = text.find(cue)
        if idx >= 0:
            after = text[idx + len(cue) : idx + len(cue) + 36]
            val = _first_number_in_span(after)
            if val is not None:
                return f"HH-{val}"
    return None


def _extract_visit_date(text: str) -> tuple[str, FieldStatus]:
    # ISO-like date spoken/typed
    m = re.search(r"(20\d{2})[-/.](\d{1,2})[-/.](\d{1,2})", text)
    if m:
        y, mo, d = int(m.group(1)), int(m.group(2)), int(m.group(3))
        try:
            return date(y, mo, d).isoformat(), "extracted"
        except ValueError:
            pass
    if "ትናንት" in text:
        # Cannot know calendar without context — leave defaulted to today with uncertain
        return date.today().isoformat(), "uncertain"
    return date.today().isoformat(), "defaulted"


def _sentence_split(text: str) -> list[str]:
    parts = re.split(r"[።\.\n]+", text)
    return [p.strip() for p in parts if p.strip()]


def _extract_sanitation_notes(text: str) -> str:
    hits: list[str] = []
    for sent in _sentence_split(text):
        if any(cue in sent for cue in SANITATION_CUES):
            hits.append(sent)
    return "። ".join(hits).strip()


def _remaining_observations(text: str, used_sentences: set[str]) -> str:
    leftover: list[str] = []
    for sent in _sentence_split(text):
        if sent in used_sentences:
            continue
        # Skip sentences that are pure count statements already captured
        if any(c in sent for c in MEMBER_CUES + CHILDREN_CUES + HOUSEHOLD_REF_CUES):
            continue
        if any(c in sent for c in SANITATION_CUES):
            continue
        leftover.append(sent)
    return "። ".join(leftover).strip()


def extract(transcript: str) -> dict[str, Any]:
    """
    Extract household visit fields from an Amharic transcript.

    Never invents missing values — uses null/"" and status flags instead.
    """
    text = _normalize_spaces(transcript)
    warnings: list[str] = []
    fields: dict[str, Any] = {
        "household_ref": None,
        "visit_date": None,
        "household_members_count": None,
        "children_count": None,
        "water_sanitation_notes": "",
        "additional_observations": "",
    }
    field_status: dict[str, FieldStatus] = {
        "household_ref": "missing",
        "visit_date": "missing",
        "household_members_count": "missing",
        "children_count": "missing",
        "water_sanitation_notes": "missing",
        "additional_observations": "missing",
    }

    if not text:
        fields["visit_date"] = date.today().isoformat()
        field_status["visit_date"] = "defaulted"
        return {"fields": fields, "field_status": field_status, "warnings": warnings}

    href = _extract_household_ref(text)
    if href:
        fields["household_ref"] = href
        field_status["household_ref"] = "extracted"

    visit_date, visit_status = _extract_visit_date(text)
    fields["visit_date"] = visit_date
    field_status["visit_date"] = visit_status

    member_nums = _find_numbers_near(text, MEMBER_CUES)
    child_nums = _find_numbers_near(text, CHILDREN_CUES)

    if member_nums:
        fields["household_members_count"] = member_nums[0]
        field_status["household_members_count"] = (
            "uncertain" if len(member_nums) > 1 else "extracted"
        )
        if len(member_nums) > 1:
            warnings.append("Multiple household member counts mentioned; please verify.")

    if child_nums:
        fields["children_count"] = child_nums[0]
        field_status["children_count"] = (
            "uncertain" if len(child_nums) > 1 else "extracted"
        )
        if len(child_nums) > 1:
            warnings.append("Multiple children counts mentioned; please verify.")

    # Explicit zero children phrasing
    if fields["children_count"] is None and re.search(
        r"(ልጆች|ህጻናት|ሕጻናት).{0,12}(የሉም|የለም|አይደሉም|ዜሮ|0)", text
    ):
        fields["children_count"] = 0
        field_status["children_count"] = "extracted"

    members = fields["household_members_count"]
    children = fields["children_count"]
    if (
        isinstance(members, int)
        and isinstance(children, int)
        and children > members
    ):
        field_status["children_count"] = "uncertain"
        field_status["household_members_count"] = "uncertain"
        warnings.append(
            "children_count exceeds household_members_count; please verify"
        )

    sanitation = _extract_sanitation_notes(text)
    if sanitation:
        fields["water_sanitation_notes"] = sanitation
        field_status["water_sanitation_notes"] = "extracted"

    used = set(_sentence_split(sanitation)) if sanitation else set()
    extra = _remaining_observations(text, used)
    if extra:
        fields["additional_observations"] = extra
        field_status["additional_observations"] = "extracted"

    return {"fields": fields, "field_status": field_status, "warnings": warnings}
