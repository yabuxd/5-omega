# Run FieldVoice ASR on Google Colab (GPU)

Model: **`SaarAI/Amharic-ASR-v3`** (CC-BY-4.0) — Amharic CTC + KenLM.  
Keeps the laptop free of torch/weights (~0.6B params + ~613 MB LM).

## 1. Colab runtime

1. Open a new Colab notebook → **Runtime → Change runtime type → GPU (T4 or better)**.
2. Use **Python 3.12 or earlier** if you change the runtime (required by `kenlm`).
3. Upload `asr_service/app.py` and `asr_service/requirements.txt`, or clone the repo.

## 2. Install & serve

```python
# Cell 1 — first run downloads ~1–2 GB of weights + LM
!pip install -q -r requirements.txt

# Cell 2 — start API on port 7860 (blocks this cell)
!uvicorn app:app --host 0.0.0.0 --port 7860
```

Wait until startup finishes loading `SaarAI/Amharic-ASR-v3` (or until the first `/health` returns `"model_loaded": true`).

## 3. Public tunnel

In a **second** cell:

```python
# Cell 3 — cloudflared quick tunnel
!curl -fsSL https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64 -o cloudflared
!chmod +x cloudflared
!./cloudflared tunnel --url http://127.0.0.1:7860
```

Or:

```python
!npx -y localtunnel --port 7860
```

Copy the `https://…` URL (no trailing slash).

## 4. Point the laptop backend

In `backend/.env`:

```env
ASR_ENDPOINT_URL=https://YOUR-TUNNEL.trycloudflare.com
ASR_TIMEOUT_SEC=120
```

Restart the local FastAPI, then smoke test:

```bash
curl -s "$ASR_ENDPOINT_URL/health"
curl -s -X POST "$ASR_ENDPOINT_URL/transcribe" \
  -F "file=@sample.wav" \
  -F "lang=amh"
```

Local health should show `"asr_configured": true`:

```powershell
Invoke-RestMethod http://127.0.0.1:8000/health
```

## Notes

- Prefer **16 kHz mono WAV**; laptop `backend/asr.py` already converts uploads.
- Keep clips **under ~40 seconds** for demos; the service chunks longer audio.
- Output is lowercased Amharic (Ge'ez), usually **without punctuation**; numbers often appear as Amharic words.
- Start Colab **~10 minutes before** the live demo; keep a backup recording if the tunnel drops.
- If Colab OOMs, try a longer GPU runtime or temporarily drop KenLM by using greedy decode in a fork — default path uses the LM via `transformers` + `pyctcdecode`.
- License: **`SaarAI/Amharic-ASR-v3` — CC-BY-4.0**.
