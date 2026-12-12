"""Local TTS adapter. Usage: python tools/tts/synth.py work/script.txt [voice]"""
import json, sys, pathlib, re
import numpy as np, soundfile as sf

ROOT = pathlib.Path(__file__).resolve().parents[2]
cfg = json.loads((ROOT / "tools/tts/config.json").read_text())
if len(sys.argv) > 2:
    cfg["voice"] = sys.argv[2]
text = (ROOT / sys.argv[1]).read_text().strip()
out = ROOT / (sys.argv[3] if len(sys.argv) > 3 else cfg["output"])

if cfg["provider"] != "kokoro":
    sys.exit(f"provider {cfg['provider']} not implemented")
from kokoro_onnx import Kokoro
k = Kokoro(str(ROOT / "tools/tts/models/kokoro-v1.0.onnx"), str(ROOT / "tools/tts/models/voices-v1.0.bin"))
if cfg["voice"] not in k.get_voices():
    sys.exit(f"voice {cfg['voice']} not installed")

# Synthesise paragraph by paragraph and join with a natural pause.
paras = [p.strip() for p in re.split(r"\n\s*\n", text) if p.strip()]
chunks = []
for i, p in enumerate(paras):
    audio, sr = k.create(p, voice=cfg["voice"], speed=cfg["speed"], lang=cfg["language"])
    chunks.append(audio)
    if i < len(paras) - 1:
        chunks.append(np.zeros(int(sr * 0.35), dtype=audio.dtype))
wav = np.concatenate(chunks)
sf.write(out, wav, sr)
print(f"{out} {len(wav)/sr:.2f}s voice={cfg['voice']} speed={cfg['speed']}")
