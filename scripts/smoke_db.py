"""Local-only Supabase connectivity smoke check (never prints secrets)."""

from __future__ import annotations

import asyncio
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
BACKEND_DIR = ROOT_DIR / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from dotenv import load_dotenv  # noqa: E402

load_dotenv(BACKEND_DIR / ".env")

import db  # noqa: E402


def main() -> int:
    if not db.supabase_configured():
        print("FAIL: SUPABASE_URL or SUPABASE_KEY missing in backend/.env")
        return 1
    try:
        rows = asyncio.run(db.list_reports(limit=1))
    except db.DbError as exc:
        msg = str(exc)
        if "Could not find the table" in msg or "PGRST" in msg or "404" in msg:
            print("FAIL: reports table missing — run backend/schema.sql in Supabase SQL Editor")
        else:
            print(f"FAIL: {msg[:240]}")
        return 2
    except Exception as exc:  # noqa: BLE001
        print(f"FAIL: {type(exc).__name__}: {exc}")
        return 3
    print(f"OK: supabase reachable; reports rows visible={len(rows)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
