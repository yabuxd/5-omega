# Host SaarAI ASR on Hugging Face (recommended vs Colab)

Uses the same FastAPI app (`app.py`). Weights load from the Hub: **`SaarAI/Amharic-ASR-v3`**.

Colab tunnels die when the tab sleeps. A Space URL stays stable.

## 1. Hugging Face account

1. Sign up / log in at [huggingface.co](https://huggingface.co).
2. (Optional) Create an access token: **Settings → Access Tokens → New token** (read is enough for public models).

## 2. Create a Docker Space

1. Go to [huggingface.co/new-space](https://huggingface.co/new-space).
2. **Space name:** e.g. `fieldvoice-asr`.
3. **SDK:** **Docker**.
4. **Hardware:** start with CPU to verify build; for demos switch to **GPU** (T4) under Space **Settings → Hardware**.
5. Create the Space.

## 3. Upload these files into the Space root

From `asr_service/` in this repo:

| File | Required |
| --- | --- |
| `Dockerfile` | yes |
| `app.py` | yes |
| `requirements.txt` | yes |
| `README.md` | yes (Space card / YAML) |

Ways to upload:

- Space **Files** tab → **+ Add file** / upload, or
- `git clone https://huggingface.co/spaces/YOUR_USER/fieldvoice-asr` then copy files, commit, push (needs `huggingface-cli login` or token).

## 4. Wait for the build

Open the Space page → **Logs**. First build installs deps and may take several minutes. First request also downloads ~1–2 GB of SaarAI weights into the Space cache.

When ready:

```text
https://YOUR_USER-fieldvoice-asr.hf.space/health
```

Should return JSON with `"model_card": "SaarAI/Amharic-ASR-v3"` and `"model_loaded": true`.

## 5. Point FieldVoice at the Space

In `backend/.env` on your laptop:

```env
ASR_ENDPOINT_URL=https://YOUR_USER-fieldvoice-asr.hf.space
ASR_TIMEOUT_SEC=180
```

No trailing slash. Restart local API:

```powershell
cd c:\Users\HP\Desktop\FieldVoice\backend
..\ .venv\Scripts\python.exe -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Check:

```powershell
Invoke-RestMethod http://127.0.0.1:8000/health
# asr_configured should be true
```

## 6. Smoke test

```powershell
Invoke-RestMethod https://YOUR_USER-fieldvoice-asr.hf.space/health

# PowerShell multipart upload example:
$uri = "https://YOUR_USER-fieldvoice-asr.hf.space/transcribe"
Invoke-RestMethod -Uri $uri -Method Post -Form @{
  file = Get-Item "C:\path\to\sample.wav"
  lang = "amh"
}
```

Then use **Record / Upload** in http://127.0.0.1:5173/

## Notes

- **GPU** strongly recommended for live demos; free CPU Spaces can time out.
- Private Space: pass a HF token only if you lock the Space; keep secrets out of git.
- This is **not** the serverless “Inference API” one-liner — that rarely supports custom CTC+KenLM stacks. Docker Space = full control.
- Colab (`colab_setup.md`) remains a fine backup if the Space is cold-starting.
