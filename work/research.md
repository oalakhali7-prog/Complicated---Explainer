# Research: How noise-cancelling headphones make silence

**Central question:** How can headphones make things quieter by adding sound?

**Viewer takeaway:** The headphones play a flipped copy of the noise; where the noise pushes the air, the copy pulls, so the two cancel at your ear. It works best on slow, deep hums because the copy always arrives a tiny bit late.

## Claims

| # | Claim (plain language) | Source | What the source supports | Confidence / caveat |
|---|---|---|---|---|
| 1 | Sound is air being squeezed and stretched (pressure wave). | Standard physics; Wikipedia "Active noise control" https://en.wikipedia.org/wiki/Active_noise_control | Sound as pressure wave; ANC adds a second sound to cancel the first. | High |
| 2 | ANC uses a microphone to hear outside noise, makes an inverted ("flipped") copy and plays it through the speaker. | Wikipedia "Noise-cancelling headphones" https://en.wikipedia.org/wiki/Noise-cancelling_headphones ; Explain That Stuff https://www.explainthatstuff.com/noisecancellingheadphones.html | Mic samples background noise; circuit makes anti-phase signal of same amplitude; played via driver. | High |
| 3 | When a push meets an equal pull, they cancel (destructive interference). | Same as above | Anti-noise erases noise by destructive interference. | High. Cancellation is local (at the ear), not everywhere. |
| 4 | A second microphone inside the cup checks what's left and the system keeps adjusting. | Explain That Stuff; SoundGuys https://www.soundguys.com/how-noise-cancelling-headphones-work-12380 | Error/feedback mic inside the earcup used to correct. | High for most modern ANC headphones (hybrid feed-forward + feedback). Not every model has both. Script says "many" implicitly: phrased as "a second microphone inside". Acceptable for hybrid designs, which are the common type. |
| 5 | ANC works best on low, steady sounds like a plane's hum; roughly below ~1 kHz. | Wikipedia ANC; PopSci https://www.popsci.com/reviews/what-is-active-noise-canceling/ | Most effective on low-frequency repetitive noise (airplane hum), below about 1 kHz. | High (general), numbers vary by model. Not stated as a number in the script. |
| 6 | Reason: the copy is always slightly late (processing delay). For long waves, being a little late barely matters; for short waves it ruins the match. | US patent 12165624; US patent 8848935 (low-latency ANC); Wikipedia ANC | Processing time small vs. one wavelength at low freq; non-negligible at high freq, can even add noise. | High. Simplified: wavelength/phase also varies across the ear at high freq. |
| 7 | A deep hum's waves are longer than a person is tall. | Physics: wavelength = 343 m/s ÷ f. 100 Hz → 3.4 m. | Engine/cabin hum is mostly low frequency (~100 Hz range). | High for ~100 Hz. |
| 8 | High sounds are blocked mostly by the ear cushions (passive isolation). | Wikipedia ANC; Noise-cancelling headphones | Passive isolation better for higher frequencies; headphones combine both. | High |

## Do not accidentally imply
- That the sound energy "disappears from the universe": the cancellation happens in the air at your ear.
- That ANC blocks all sound or voices completely: it is weaker on high, sudden sounds.
- That the flipped wave is a different "silent" sound: it is a real sound you could hear on its own.
- That the delay is large: it's tiny, but for short waves even tiny is too much.
- Wave pictures are a simplified drawing of air pressure over time, not literal shapes in the air.
