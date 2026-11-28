"""
Download Amharic speech samples from Hugging Face (no Docker).

Uses the Hub datasets-server API + HF_TOKEN from backend/.env.
Default: google/WaxalNLP  config=amh_asr_v2  (CC BY-SA 4.0)

  python eval/fetch_amharic_dataset.py
  python eval/fetch_amharic_dataset.py --n 15

Writes eval/samples/*.(mp3|wav) and eval/samples/manifest.json
"""

from __future__ import annotations

import argparse
import json
import os
import ssl
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT_DEFAULT = Path(__file__).resolve().parent / "samples"

try:
    from dotenv import load_dotenv

    load_dotenv(ROOT / "backend" / ".env")
except ImportError:
    env_path = ROOT / "backend" / ".env"
    if env_path.exists():
        for line in env_path.read_text(encoding="utf-8").splitlines():
            if not line.strip() or line.strip().startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip())


def _token() -> str:
    return (
        os.getenv("HF_TOKEN", "").strip()
        or os.getenv("HUGGING_FACE_HUB_TOKEN", "").strip()
    )


def _get_json(url: str, token: str) -> dict:
    req = urllib.request.Request(
        url,
        headers={
            "Authorization": f"Bearer {token}",
            "User-Agent": "FieldVoice/1.0",
        },
    )
    ctx = ssl.create_default_context()
    with urllib.request.urlopen(req, context=ctx, timeout=120) as resp:
        return json.loads(resp.read().decode("utf-8"))


def _download(url: str, dest: Path, token: str) -> None:
    req = urllib.request.Request(
        url,
        headers={
            "Authorization": f"Bearer {token}",
            "User-Agent": "FieldVoice/1.0",
        },
    )
    ctx = ssl.create_default_context()
    with urllib.request.urlopen(req, context=ctx, timeout=180) as resp:
        dest.write_bytes(resp.read())


def fetch_waxal(n: int, config: str, token: str) -> list[dict]:
    url = (
        "https://datasets-server.huggingface.co/rows"
        f"?dataset=google%2FWaxalNLP&config={config}&split=test"
        f"&offset=0&length={n}"
    )
    payload = _get_json(url, token)
    clips: list[dict] = []
    for item in payload.get("rows") or []:
        row = item.get("row") or {}
        text = (row.get("transcription") or row.get("text") or "").strip()
        audio = row.get("audio") or []
        src = None
        if isinstance(audio, list) and audio:
            src = audio[0].get("src")
        elif isinstance(audio, dict):
            src = audio.get("src")
        if not text or not src:
            continue
        clips.append(
            {
                "id": str(row.get("id") or f"waxal_{len(clips):04d}"),
                "transcript": text,
                "audio_url": src,
                "dataset": f"google/WaxalNLP:{config}",
                "language": row.get("language") or "amh",
            }
        )
    return clips


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--n", type=int, default=12)
    parser.add_argument("--config", default="amh_asr_v2")
    parser.add_argument("--out", type=Path, default=OUT_DEFAULT)
    args = parser.parse_args()

    token = _token()
    if not token:
        print("Set HF_TOKEN in backend/.env (Hugging Face access token).")
        return 2

    args.out.mkdir(parents=True, exist_ok=True)
    try:
        clips = fetch_waxal(args.n, args.config, token)
    except urllib.error.HTTPError as exc:
        print(f"HF API error {exc.code}: {exc.read()[:300]!r}")
        return 1

    rows = []
    for i, clip in enumerate(clips):
        ext = ".mp3" if "audio/mpeg" in (clip["audio_url"] or "") or ".mp3" in clip["audio_url"] else ".wav"
        safe_id = f"waxal_{i:04d}"
        path = args.out / f"{safe_id}{ext}"
        try:
            _download(clip["audio_url"], path, token)
        except Exception as exc:  # noqa: BLE001
            print(f"skip audio {safe_id}: {exc}")
            path = None
        entry = {
            "id": safe_id,
            "hf_id": clip["id"],
            "file": path.name if path and path.exists() else None,
            "transcript": clip["transcript"],
            "dataset": clip["dataset"],
            "license": "CC BY-SA 4.0",
            "language": clip["language"],
        }
        rows.append(entry)
        preview = clip["transcript"][:80].replace("\n", " ")
        print(f"saved {entry['file'] or '(text-only)'}: {preview}")

    manifest = {
        "source": "google/WaxalNLP",
        "config": args.config,
        "split": "test",
        "n": len(rows),
        "huggingface": "https://huggingface.co/datasets/google/WaxalNLP",
        "clips": rows,
    }
    man = args.out / "manifest.json"
    man.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Wrote {man} ({len(rows)} clips)")
    return 0 if rows else 1


if __name__ == "__main__":
    raise SystemExit(main())
