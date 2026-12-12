# QA: remote-infrared-camera

Output: `output/remote-infrared-camera.mp4` (not committed) · contact sheet `output/remote-infrared-camera_contact-sheet.jpg`

## Technical
- H.264 1080×1920, 30 fps, AAC; video 64.167 s, audio 64.171 s; decodes end to end (ffmpeg null decode).
- Mix: −15.0 LUFS integrated, −1.5 dBTP (two-pass loudnorm, linear).

## Audio
- Narration: ElevenLabs, Adam - Radio Announcer (wBXNqKUATyqu0RtYt25i), eleven_v4, fixed settings; unprocessed (MP3→WAV only). 1,004 characters.
- 63 ms lead-in before the first word, 216 ms tail: first and last words not clipped. No silence over 0.6 s inside the take.
- Word timings: sherpa-onnx ASR mapped to script, 183/193 exact; 10 split/misheard variants ("T V", "IN FOR RED", "CENSER", "SELFY", one "INFANT" for "infrared") mapped by position. Captions derived from these timings.
- I could not listen to the take here; pronunciation checked only through the ASR transcript, which matched the script apart from the variants above.

## Visual (contact sheet inspected, two preview rounds + one fix round after the first full render)
- Fixed after first full render: eye/sensor labels overlapped the objects; "blue: short waves" label too dark.
- Known, accepted: in the remote/TV scene and the hook's close-up the lower part of the remote sits behind the captions (LED, rings and TV stay above them). The glow at the end partly covers the remote's top buttons (intended reveal).
- Honesty tags on screen: "Simplified · not to scale", "Infrared drawn so you can see it", "Depends on the phone", "Simplified · colour varies by camera", "Infrared, made visible for you".
- All visuals code-generated (Three.js + SVG); no stock or AI images. Fonts: Inter, Space Grotesk (OFL, bundled via @fontsource).
