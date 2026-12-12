# Tools

Model files are not committed. To set them up in a fresh environment:

```bash
pip install kokoro-onnx soundfile sherpa-onnx
# TTS (Kokoro v1.0, Apache-2.0)
mkdir -p tools/tts/models && cd tools/tts/models
curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
cd -
# Word timings (sherpa-onnx zipformer English ASR)
mkdir -p tools/align/models && cd tools/align/models
curl -LO https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-zipformer-en-2023-06-26.tar.bz2
tar xjf sherpa-onnx-zipformer-en-2023-06-26.tar.bz2 && rm sherpa-onnx-zipformer-en-2023-06-26.tar.bz2
```

Pipeline:

1. `python3 tools/tts/synth.py work/script.txt` → `work/voice_raw.wav` (settings in `tools/tts/config.json`)
2. Trim/pad with ffmpeg → `work/voice.wav`, 16 kHz copy → `work/voice16k.wav`
3. `python3 tools/align/align.py work/voice16k.wav work/script.txt work/words.json`
4. `python3 tools/audio/sound.py` → `work/bed.wav` (procedural bed + effects)
5. Mix + two-pass loudnorm (−15 LUFS, −1.5 dBTP) → `public/audio/mix.wav`
6. `node tools/render/stills.mjs <dir> 0.5 <frames…>` for previews; `npx remotion render src/index.ts Microwave output/<slug>.mp4 --props='{"withAudio":true}'`
7. `bash tools/qa/contact_sheet.sh output/<slug>.mp4`

## Audio tags (narration script)

Tags in `work/script.txt` are interpreted by `tools/tts/tags.py`; captions and alignment use the text without tags.

| Tag | Effect |
|---|---|
| `[pause 0.8]` | 0.8 s of silence at this point |
| `[slow]` / `[fast]` | next sentence at speed 0.90 / 1.10 |
| `[speed 0.95]` | next sentence at an explicit speed (clamped to 0.8–1.2) |
| `[gigahertz](/ɡˈɪɡəhˌɜɹts/)` | fixed pronunciation in Kokoro phonemes |

Kokoro has no emotion tags (whisper, laugh, excited, …).
