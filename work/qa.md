# QA: noise-cancelling-headphones

**File:** `output/noise-cancelling-headphones.mp4` (35.1 MB)

## Technical (ffprobe / ffmpeg)
- H.264, 1080×1920, 30 fps, 2115 frames, 70.50 s
- AAC 48 kHz stereo, 70.51 s (aligned with video)
- Full decode with ffmpeg: no errors
- Loudness: −15.0 LUFS integrated, −1.5 dBFS peak (two-pass loudnorm, linear)

## Audio
- Narration: ElevenLabs, Adam - Radio Announcer (`wBXNqKUATyqu0RtYt25i`), eleven_v4, stability 0.85, similarity 0.5, style 0, speaker boost. 1,027 characters.
- Unprocessed: no speed, pitch or pause changes. The take is placed 0.30 s into the video so the first word has a lead-in.
- Alignment: 190/190 words mapped; 189 exact ASR matches, 1 ASR spelling ("pulls" heard as "poles") kept at its ASR time.
- Start and end checked by level: first word rises from 0 s, last word decays fully before 68.88 s; nothing cut off.
- The cabin hum sits about 12 dB under the voice and drops to nothing at "cancel out", so the sound shows the idea too.
- Limitation: I could not listen by ear in this environment. Checks were level measurements plus ASR matching.

## Visual (contact sheet: `output/noise-cancelling-headphones_contact-sheet.jpg`)
- Checked 24 frames covering every scene and boundary. No black, frozen or clipped frames. Captions stay clear of the diagrams.
- Preview round 1 fixes: headphones too large under the titles (scenes 1 and 8), and the leftover wave was hard to see among three lines (dimmed the coloured waves).
- Simplifications: waves are drawn as pictures of air pressure. The delay is exaggerated for visibility. The figure is drawn at the same scale as a ~100 Hz wave (≈3.4 m vs 1.5 m).
- The 3D headphones rendered through WebGL (ANGLE) in headless Chromium. No fallback was needed.
