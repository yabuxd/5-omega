"""Local-only smoke test: never prints secrets."""

from __future__ import annotations

import sys

from dotenv import load_dotenv

load_dotenv()

import db  # noqa: E402


def main() -> int:
    if not db.supabase_configured():
        print("FAIL: SUPABASE_URL or SUPABASE_KEY missing in backend/.env")
        return 1
    try:
        rows = __import__("asyncio").run(db.list_reports(limit=1))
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
