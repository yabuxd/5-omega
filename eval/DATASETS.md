# Amharic datasets (Hugging Face — no Docker)

## Primary speech set: WAXAL Amharic

| | |
| --- | --- |
| Hub | [`google/WaxalNLP`](https://huggingface.co/datasets/google/WaxalNLP) |
| Config | `amh_asr_v2` |
| License | **CC BY-SA 4.0** |

### Setup token (local only)

1. Create a token at https://huggingface.co/settings/tokens  
2. Put it in **`backend/.env`** (gitignored):

```env
HF_TOKEN=hf_your_token_here
```

Never commit the token. If it was pasted in chat, **revoke and recreate** it.

### Download demo clips

```powershell
cd c:\Users\HP\Desktop\FieldVoice
.\.venv\Scripts\python.exe eval\fetch_amharic_dataset.py --n 12
```

Creates `eval/samples/manifest.json` + audio files.

### Demo without GPU ASR

Copy a `transcript` from `manifest.json` into the UI **Paste Transcript** path.

### Live ASR WER (needs Colab ASR URL)

```powershell
$env:ASR_ENDPOINT_URL="https://YOUR-TUNNEL"
.\.venv\Scripts\python.exe eval\eval_asr.py
```

## Other Hub options

- [`israel/AmharicASR`](https://huggingface.co/datasets/israel/AmharicASR)
- [`Ephrem/Amharic_ASR_Dataset`](https://huggingface.co/datasets/Ephrem/Amharic_ASR_Dataset)
- Common Voice Amharic (`mozilla-foundation/common_voice_17_0`, `am`)

## Text-only extractor suite

`eval/synthetic_cases.json` — synthetic household visit notes (not speech).
