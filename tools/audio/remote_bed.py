"""Procedural sound bed + effects for remote-infrared-camera (no external audio).
Writes work/bed.wav (48 kHz stereo). Cue times are narration seconds (work/words.json)."""
import numpy as np, soundfile as sf, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
SR, DUR = 48000, 1925 / 30
n = int(SR * DUR); t = np.arange(n) / SR
rng = np.random.default_rng(940)
L = np.zeros(n); R = np.zeros(n)

def env(t0, t1, fade=1.0):
    e = np.clip((t - t0) / fade, 0, 1) * np.clip((t1 - t) / fade, 0, 1)
    return e * e * (3 - 2 * e)

def onepole(x, a):
    y = np.empty_like(x); acc = 0.0
    for i in range(len(x)): acc += a * (x[i] - acc); y[i] = acc
    return y

def add(sig, at, gain, pan=0.0):
    i = int(at * SR); sig = sig[: max(0, n - i)]
    L[i:i+len(sig)] += sig * gain * (1 - pan); R[i:i+len(sig)] += sig * gain * (1 + pan)

# 1. Night-room pad: soft D / A / E / F# cluster, slow breathing.
pad = np.zeros(n)
for f, g in [(73.42, 1.0), (110, 0.55), (146.83, 0.4), (164.81, 0.22), (185, 0.15)]:
    pad += g * (np.sin(2*np.pi*f*t) + 0.5*np.sin(2*np.pi*f*1.004*t + 0.9))
pad *= 0.6 + 0.4 * np.sin(2*np.pi*t/9.0)
air = onepole(rng.standard_normal(n), 0.015)
pad = pad / np.abs(pad).max() * 0.6 + air / np.abs(air).max() * 0.2
pad *= env(0, DUR, 2.5) * (1 + 0.6 * env(59.8, DUR, 1.5))
L += pad * 0.10; R += pad * 0.10

def click(dur=0.08, f=1100):
    tt = np.arange(int(SR*dur))/SR
    return np.sin(2*np.pi*f*tt*np.exp(-tt*30))*np.exp(-tt*60) + 0.35*rng.standard_normal(len(tt))*np.exp(-tt*140)

def whoosh(dur=0.9):
    m = int(SR*dur); tt = np.arange(m)/SR
    x = rng.standard_normal(m); a = 0.02 + 0.22*np.sin(np.pi*tt/dur)**2
    y = np.empty(m); acc = 0.0
    for i in range(m): acc += a[i]*(x[i]-acc); y[i] = acc
    return y*np.sin(np.pi*tt/dur)**2/0.3

def tone(f, dur, decay=6.0):
    tt = np.arange(int(SR*dur))/SR
    return np.sin(2*np.pi*f*tt)*np.exp(-tt*decay)*np.minimum(1, tt/0.004)*np.clip((dur-tt)/0.05, 0, 1)

def shimmer(dur=1.4):
    tt = np.arange(int(SR*dur))/SR
    s = sum(np.sin(2*np.pi*f*tt + k)*g for k, (f, g) in enumerate([(1174.7, 1), (1760, .6), (2349.3, .35), (2960, .2)]))
    return s*np.minimum(1, tt/0.25)*np.exp(-tt*2.2)

add(click(), 2.96, 0.28)                 # button press
add(whoosh(1.0), 3.3, 0.09, 0.2)         # phone slides in
add(whoosh(0.9), 5.75, 0.06, -0.2)       # phone out
add(whoosh(0.9), 9.4, 0.06, 0.2)         # phone back
add(whoosh(1.1), 12.0, 0.08, -0.2)       # to the wave
for c, f in [(16.8, 1318.5), (18.5, 880), (25.44, 587.3)]:
    add(tone(f, 0.5, 8), c, 0.05)        # colour changes
add(whoosh(1.1), 29.0, 0.08, 0.2)        # to the remote + TV
add(click(0.06, 1300), 32.42, 0.15)      # press
CODE = [1,1,1,1,0,0,1,0,1,0,0,1,1,0,1,0,0,0]
for k in range(int(32.5*12), int(39.9*12)):
    if CODE[k % 18] and not CODE[(k-1) % 18]:
        add(tone(2400, 0.04, 60), k/12, 0.018, 0.3)   # tiny blink ticks
add(click(0.06, 1300), 35.5, 0.15)       # second button
add(tone(1568, 0.25, 12), 37.95, 0.06); add(tone(2093, 0.3, 10), 38.1, 0.06)  # sensor reads
add(tone(987.8, 0.25, 10), 39.05, 0.06)  # volume bar
add(whoosh(1.1), 39.8, 0.08, -0.2)       # to eye vs sensor
add(whoosh(0.7), 46.3, 0.07, 0.4)        # filter glass slides in
add(click(0.05, 3000), 46.95, 0.06, 0.4)
add(whoosh(1.0), 47.4, 0.07, -0.2)       # to phones
add(whoosh(0.6), 49.9, 0.05, 0.3)        # selfie phone up
add(whoosh(1.0), 51.1, 0.07, 0.2)        # to pixels
add(shimmer(1.6), 55.7, 0.05)            # pale purple glow
add(whoosh(1.1), 56.8, 0.07, -0.2)       # back to the remote
add(shimmer(2.4), 59.9, 0.06)            # it was shining
add(tone(587.3, 2.5, 1.5) + 0.5*tone(880, 2.5, 1.8), 63.2, 0.05)  # end

mix = np.stack([L, R], 1)
mix *= np.clip((DUR - t) / 0.08, 0, 1)[:, None]
peak = np.abs(mix).max(); print("bed peak", peak)
sf.write(ROOT / "work/bed.wav", mix / max(1, peak / 0.9), SR)
