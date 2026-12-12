"""Local TTS adapter (Kokoro) with simple audio tags. Not the default: the
channel uses ElevenLabs (tools/tts/elevenlabs.py). Use Kokoro only if the user asks.

Usage: python tools/tts/synth.py <script.txt> [voice] [output.wav]

Audio tags (stripped before speech; see tools/tts/tags.py for the parser):
  [pause 0.8]           insert 0.8 s of silence here
  [slow] / [fast]       speak the next sentence at speed 0.90 / 1.10
  [speed 0.95]          speak the next sentence at an explicit speed (0.8–1.2)
  [word](/phonemes/)    pronounce "word" with the given Kokoro phonemes
Voice may be a blend: "am_puck*0.6+am_liam*0.4".
A blank line between paragraphs gives a 0.35 s pause (unless a [pause] tag is there).
"""
import json, sys, pathlib
import numpy as np, soundfile as sf

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools/tts"))
from tags import parse  # noqa: E402

cfg = json.loads((ROOT / "tools/tts/config.json").read_text())
cfg = {**cfg.get("kokoro_fallback_only_if_user_asks", {}), "provider": "kokoro"} if cfg.get("provider") != "kokoro" else cfg
if len(sys.argv) > 2 and sys.argv[2]:
    cfg["voice"] = sys.argv[2]
text = (ROOT / sys.argv[1]).read_text().strip()
out = ROOT / (sys.argv[3] if len(sys.argv) > 3 else cfg["output"])

if cfg["provider"] != "kokoro":
    sys.exit(f"provider {cfg['provider']} not implemented")
from kokoro_onnx import Kokoro
k = Kokoro(str(ROOT / "tools/tts/models/kokoro-v1.0.onnx"), str(ROOT / "tools/tts/models/voices-v1.0.bin"))
def resolve_voice(spec: str):
    """'am_puck' or a blend like 'am_puck*0.6+am_liam*0.4' (weights are normalised)."""
    parts = []
    for item in spec.split("+"):
        name, _, w = item.partition("*")
        if name not in k.get_voices():
            sys.exit(f"voice {name} not installed; available: {', '.join(k.get_voices())}")
        parts.append((name, float(w or 1)))
    if len(parts) == 1:
        return parts[0][0]
    tot = sum(w for _, w in parts)
    return sum(k.get_voice_style(n) * (w / tot) for n, w in parts)
voice = resolve_voice(cfg["voice"])
lang = cfg.get("language", "en-us")
if cfg["voice"].startswith("b") and lang == "en-us":
    lang = "en-gb"  # British voices get British phonemes

def phonemes(parts):
    """parts: list of (text, phoneme_override_or_None) -> one phoneme string."""
    out = []
    for t, ph in parts:
        if ph:
            out.append(ph)
        elif t.strip():
            out.append(k.tokenizer.phonemize(t, lang))
    return " ".join(p.strip() for p in out if p.strip())

sr = cfg["sample_rate"]
chunks, log = [], []
for seg in parse(text):
    if seg["type"] == "pause":
        chunks.append(np.zeros(int(sr * seg["seconds"]), dtype=np.float32)); log.append(f"pause {seg['seconds']}")
        continue
    speed = cfg["speed"] * seg["speed"]
    ph = phonemes(seg["parts"])
    if not ph:
        continue
    audio, sr = k.create(ph, voice=voice, speed=speed, lang=lang, is_phonemes=True)
    if log and log[-1].startswith("speech"):  # sentence split by a tag: keep a natural gap
        chunks.append(np.zeros(int(sr * 0.22), dtype=np.float32))
    chunks.append(audio.astype(np.float32))
    log.append(f"speech {len(audio)/sr:.2f}s speed {speed:.2f}")
wav = np.concatenate(chunks)
sf.write(out, wav, sr)
print(f"{out} {len(wav)/sr:.2f}s voice={cfg['voice']} lang={lang}")
for line in log:
    print("  ", line)
