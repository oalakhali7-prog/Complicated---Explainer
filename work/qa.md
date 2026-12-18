# QA: paper-folding-doubling

File: `output/paper-folding-doubling.mp4` (12.1 MB, not committed)

## Technical (ffprobe / ffmpeg)
- H.264, 1080×1920, 30 fps, 69.60 s video; AAC 48 kHz stereo, 69.61 s: aligned.
- Full decode: OK. Black frames (>0.3 s): none. Long silences: none.
- Loudness: −15.0 LUFS integrated, peak −1.5 dBFS (two-pass loudnorm, linear). Sound bed about 15 LU under the voice.

## Audio
- ElevenLabs, Adam - Radio Announcer, eleven_v4, fixed settings; unprocessed (MP3 → WAV only).
- First sound at 0.04 s, last at 68.36 s of 68.56 s: nothing clipped.
- Alignment: 187/187 script words placed, 181 exact ASR matches; the rest are number words split by the ASR ("forty two") and "Brittany" for "Britney", all at the right spot.
- Captions are built from the aligned words.

## Visual (contact sheet: `output/paper-folding-doubling_contact-sheet.jpg`)
- 3 preview rounds. Fixed: dark Moon (light direction), camera too close / block covering the counter in scene 2, tiny layer lines (pitch 4.4 → 6 px), "×5" rounding in the thickness readout, strip invisible in the wide shot (width now grows, labelled "strip width exaggerated"), overlapping 1 km / 1.2 km labels, oversized notebook in the zoom.
- Honesty labels on screen: "(if it were possible)", "thickness exaggerated", "strip width exaggerated", "if each sheet is 0.1 mm", "Earth and Moon drawn 4× bigger".
- 3D (Three.js via @remotion/three, ANGLE) rendered without fallback.

## Known limitations
- Folded paper is drawn as sharp-edged boxes (real folds are rounded).
- The 2D strip in scene 4 is a schematic of the trend, not to scale.
