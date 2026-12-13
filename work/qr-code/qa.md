# QA: qr-code-still-scans

**File:** output/qr-code-still-scans.mp4 (15.7 MB)

## Technical
- H.264, 1080×1920, 30 fps, 2146 frames (71.53 s); AAC audio 71.55 s (encoder padding only).
- Full decode with ffmpeg: no errors.
- Loudness: −15.0 LUFS integrated, sample peak −1.4 dBFS (bed ~20 dB under the voice).

## Voice
- ElevenLabs, Adam - Radio Announcer (wBXNqKUATyqu0RtYt25i), eleven_v4, fixed settings. No speed, pitch or pause changes.
- Speech starts at 0.00 s and ends at 70.9 s; no gaps over 1.2 s; nothing cut off.
- Word timings: local ASR + script mapping, 200/213 exact matches; the other 13 are ASR spellings ("CUARCODE", "BACK UP"), mapped in order.

## Accuracy checks (decoder on frames of the final MP4)
| Time | What is on screen | Result |
|---|---|---|
| 3.9 s, 8.5 s | torn corner | decodes "COMPLICATED THINGS EXPLAINED SIMPLE" |
| 42.9 s | scratch + stain + rip | decodes |
| 51.5 s | 22 of 70 blocks gone (31%) | decodes |
| 64.9 s | logo in the middle | decodes |

Also checked on the clean code (`tools/qr/check.mjs`). The module colours in scenes 4 and 9 are the code's real layout.

## Visual (contact sheet: output/qr-code-still-scans_contact-sheet.jpg)
- No blank, black or frozen scenes; captions stay clear of the code; labels stay inside safe margins.
- Fixed during preview: empty screen at "three numbers" (empty slots added); cue words that matched an earlier occurrence (scene 3 "thirteen", scene 5 "works"/"rip", scene 7 "up", scene 9 "message").

## Known limitations
- The repair animation (squares refilling one by one) is a picture of the idea, not how Reed–Solomon decoding actually runs.
- The narration says "spread across the whole square". In this code the backup covers most of the square, but the message blocks sit together on the right. The video shows the real layout.
- The decoder used is jsQR, not a phone camera. Phones are usually at least as forgiving.
