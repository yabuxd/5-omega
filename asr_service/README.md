---
title: FieldVoice ASR
emoji: 🎙️
colorFrom: red
colorTo: gray
sdk: docker
app_port: 7860
pinned: false
license: apache-2.0
short_description: SaarAI Amharic ASR API for FieldVoice
---

# FieldVoice ASR (Hugging Face Space)

Serves **`SaarAI/Amharic-ASR-v3`** (CC-BY-4.0) behind FastAPI:

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/health` | Model loaded? |
| POST | `/transcribe` | `multipart/form-data` with `file` (+ optional `lang=amh`) |

Point FieldVoice at this Space:

```env
ASR_ENDPOINT_URL=https://YOUR_USER-YOUR_SPACE.hf.space
```

No trailing slash. Prefer **GPU** hardware on the Space (CPU works but is slow for demos).

See [`hf_space_setup.md`](hf_space_setup.md) for create/deploy steps.
