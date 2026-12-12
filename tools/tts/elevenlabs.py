#!/usr/bin/env python3
"""Narration in ElevenLabs with the user's fixed voice. No processing.

usage: python3 tools/tts/elevenlabs.py work/script.txt [--out work] [--check]
  writes <out>/voice_el.mp3 (raw take), <out>/voice.wav (same take as WAV),
  <out>/voice_metadata.json. --check only prints the remaining credits.

The key is never stored here: in cloud sessions the network proxy adds it for
api.elevenlabs.io; locally ELEVENLABS_API_KEY is used.
"""
import json, os, subprocess, sys, urllib.request, urllib.error, pathlib

VOICE_NAME = "Adam - Radio Announcer"
VOICE_ID = "wBXNqKUATyqu0RtYt25i"
MODEL = "eleven_v4"
SETTINGS = {"stability": 0.85, "similarity_boost": 0.5, "style": 0.0, "use_speaker_boost": True}
API = "https://api.elevenlabs.io/v1"
KEY = os.environ.get("ELEVENLABS_API_KEY", "sk_proxy")  # placeholder: the proxy replaces it


def call(url, body=None, accept="application/json"):
    req = urllib.request.Request(url, data=body, headers={"xi-api-key": KEY, "Content-Type": "application/json", "Accept": accept})
    try:
        return urllib.request.urlopen(req, timeout=300).read()
    except urllib.error.HTTPError as e:
        sys.exit(f"ElevenLabs refused the request ({e.code}): {e.read()[:300]!r}")
    except urllib.error.URLError as e:
        sys.exit(f"ElevenLabs not reachable: {e.reason}")


def credits():
    d = json.loads(call(f"{API}/user/subscription"))
    return d["character_limit"] - d["character_count"]


args = sys.argv[1:]
left = credits()
if "--check" in args:
    print(f"credits left: {left}"); sys.exit()
src = pathlib.Path(args[0])
out = pathlib.Path(args[args.index("--out") + 1]) if "--out" in args else pathlib.Path("work")
out.mkdir(parents=True, exist_ok=True)
text = src.read_text(encoding="utf-8").strip()
if len(text) > left:
    sys.exit(f"not enough credits: script {len(text)} characters, {left} left")

mp3 = call(f"{API}/text-to-speech/{VOICE_ID}?output_format=mp3_44100_128",
           json.dumps({"text": text, "model_id": MODEL, "voice_settings": SETTINGS}).encode(), "audio/mpeg")
(out / "voice_el.mp3").write_bytes(mp3)
# Format conversion only: no tempo, pitch or silence changes.
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(out / "voice_el.mp3"), "-ar", "44100", "-ac", "1", str(out / "voice.wav")], check=True)
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(out / "voice.wav")],
                           capture_output=True, text=True).stdout)
meta = {"provider": "elevenlabs", "voice": VOICE_NAME, "voice_id": VOICE_ID, "model": MODEL, "voice_settings": SETTINGS,
        "characters": len(text), "credits_left_before": left, "duration_s": round(dur, 3),
        "processing": "none (MP3 -> WAV conversion only)"}
(out / "voice_metadata.json").write_text(json.dumps(meta, indent=1))
print(f"{out/'voice.wav'} {dur:.2f}s, {len(text)} characters, {left - len(text)} credits left")
