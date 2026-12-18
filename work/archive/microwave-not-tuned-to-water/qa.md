# QA: microwave-not-tuned-to-water

File: `output/microwave-not-tuned-to-water.mp4` (31.4 MB, not committed)

## Technical (ffprobe / ffmpeg)
- H.264 High, yuv420p (TV range, BT.709), 1080×1920, 30 fps, 2080 frames, 69.33 s
- AAC LC 48 kHz stereo, 69.33 s: audio and video lengths match
- Decoded start to end with no errors
- Loudness −15.0 LUFS integrated, true peak −1.5 dBTP; narration −22 LUFS vs bed −39 LUFS before normalisation (about 17 dB of separation)

## Visual (contact sheet: output/microwave-not-tuned-to-water_contact-sheet.jpg)
- 22 frames covering every scene boundary and mid-scene point, inspected
- Fixed in earlier rounds: oven door too opaque; molecule close-up cropped and overlapping the title; scene 4 molecule grid spilling into the captions; scene 5 waves overlapping labels; scene 6 ray invisible (1 px GL lines → tube mesh); δ+ halo shown too early; stray strike-through stub at frame 0; scene 5 nearly empty for ~2 s; scene 7 oven cut off at the right edge
- 3D is real WebGL (Three.js via @remotion/three, ANGLE/SwiftShader in headless Chromium); no fallback needed
- Determinism: the same frame rendered twice gave identical pixels (max diff 0)
- Remaining minor issue: the "hot"/"cold" labels in scene 6 sit near the cavity edges rather than on a specific spot

## Audio / captions
- First word not clipped (150 ms lead-in); narration ends at 68.44 s, followed by the oven "ding" at 68.66 s
- Word timings: sherpa-onnx ASR token timestamps, 191/199 exact word matches, the other 8 were spelling/split variants (micro wave, neighbors, giggerts…). ASR put sentence-initial words 0.2–0.5 s early, so starts were snapped out of measured pauses (40 words adjusted). Spot-checked 7 sentence starts in the final render: each caption appears with its sentence.
- Pronunciation: Kokoro phonemises "gigahertz" as /ˈɡɪɡəˌhɜːts/ (final z close to s). The ASR heard it as "giggerts", which may be a model vocabulary limitation. It hasn't been checked by ear in this headless environment, so please listen to it.
- No human listening pass was possible here. Checks were instrumental only (levels, silences, ASR transcript match).

## Accuracy
- Every factual claim is mapped to a source in research.md; illustrative visuals carry "Simplified", "Schematic" or "simplified (Debye) model" tags
