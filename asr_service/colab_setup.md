# Run FieldVoice ASR on Google Colab (GPU)

Keeps the laptop free of torch/omnilingual weights (~1.3 GiB model).

## 1. Colab runtime

1. Open a new Colab notebook → **Runtime → Change runtime type → GPU (T4)**.
2. Upload `asr_service/app.py` and `asr_service/requirements.txt`, or clone the repo.

## 2. Install & serve

```python
# Cell 1
!pip install -q -r requirements.txt fastapi uvicorn python-multipart

# Cell 2 — start API on port 7860
!uvicorn app:app --host 0.0.0.0 --port 7860
```

Wait until logs show the model loaded (`omniASR_CTC_300M`).

## 3. Public tunnel

In a **second** cell (or local terminal pointed at Colab via SSH):

```bash
# cloudflared quick tunnel (preferred)
cloudflared tunnel --url http://127.0.0.1:7860
```

Or:

```bash
ngrok http 7860
```

Copy the `https://…` URL (no trailing slash).

## 4. Point the laptop backend

In `backend/.env`:

```env
ASR_ENDPOINT_URL=https://YOUR-TUNNEL.trycloudflare.com
```

Smoke test:

```bash
curl -s "$ASR_ENDPOINT_URL/health"
curl -s -X POST "$ASR_ENDPOINT_URL/transcribe" \
  -F "file=@sample.wav" \
  -F "lang=amh_Ethi"
```

## Notes

- Keep clips **under ~40 seconds** (Omnilingual CTC limit).
- Prefer **16 kHz mono WAV**; the laptop `backend/asr.py` already converts uploads.
- Start Colab **~10 minutes before** the live demo; capture a backup screen recording if cellular drops.
- License: `omniASR_CTC_300M` / `facebook/omniASR-CTC-300M` — **MIT**.
