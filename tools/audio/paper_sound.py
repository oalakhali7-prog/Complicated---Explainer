"""Procedural sound bed + effects for paper-folding-doubling (no external audio).
Writes work/bed.wav (48 kHz stereo). Cue times are narration seconds (words.json / storyboard)."""
import numpy as np, soundfile as sf, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
SR, DUR = 48000, 2088 / 30
n = int(SR * DUR); t = np.arange(n) / SR
rng = np.random.default_rng(42)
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

# 1. Pad: soft D chord, slow swell; brighter during the zoom-out (51-61 s)
pad = np.zeros(n)
for f, g in [(73.42, 1.0), (110.0, 0.6), (146.83, 0.45), (185.0, 0.22), (220.0, 0.15)]:
    pad += g * (np.sin(2*np.pi*f*t) + 0.5*np.sin(2*np.pi*f*1.004*t + 0.9))
pad *= 0.6 + 0.4 * np.sin(2*np.pi*t/13.0)
air = onepole(rng.standard_normal(n), 0.03)
pad = pad / np.abs(pad).max() * 0.6 + air / np.abs(air).max() * 0.2
pad *= env(0, DUR, 2.0) * (1 + 0.6 * env(51.0, 61.3, 2.0))
L += pad * 0.09; R += pad * 0.09

# 2. Effects
def crease(dur=0.35):  # paper fold: crackly filtered noise with a soft swoosh
    m = int(SR*dur); tt = np.arange(m)/SR
    x = rng.standard_normal(m) * (rng.random(m) < 0.25)
    y = x - onepole(x, 0.15)  # high-passed crackle
    sw = onepole(rng.standard_normal(m), 0.08) * np.sin(np.pi*tt/dur)
    return (y * 0.8 + sw * 1.5) * np.exp(-tt*6) * np.minimum(1, tt/0.01)

def whoosh(dur=0.9):
    m = int(SR*dur); tt = np.arange(m)/SR
    x = rng.standard_normal(m); a = 0.02 + 0.25*np.sin(np.pi*tt/dur)**2
    y = np.empty(m); acc = 0.0
    for i in range(m): acc += a[i]*(x[i]-acc); y[i] = acc
    return y * np.sin(np.pi*tt/dur)**2 / 0.3

def thump(dur=0.5, f=70):
    tt = np.arange(int(SR*dur))/SR
    return np.sin(2*np.pi*f*tt*(1+0.5*np.exp(-tt*20))) * np.exp(-tt*9)

def tap(f=520):
    tt = np.arange(int(SR*0.12))/SR
    return np.sin(2*np.pi*f*tt) * np.exp(-tt*45) + 0.3*rng.standard_normal(len(tt))*np.exp(-tt*150)

def riser(dur, f0=180, f1=720):
    tt = np.arange(int(SR*dur))/SR
    ph = 2*np.pi*np.cumsum(f0*(f1/f0)**(tt/dur))/SR
    return (np.sin(ph) + 0.3*np.sin(2*ph)) * (tt/dur)**2

def chord(dur=1.8):
    tt = np.arange(int(SR*dur))/SR
    s = sum(g*np.sin(2*np.pi*f*tt)*np.exp(-tt*d) for f, g, d in [(587.3, 1, 2.2), (880, 0.7, 2.6), (1174.7, 0.4, 3.2), (1479.98, 0.2, 4)])
    return s * np.minimum(1, tt/0.01)

for at in [0.25, 0.95, 4.85, 5.4, 5.95, 6.5, 7.05, 26.9, 28.74, 30.76, 31.6]:
    add(crease(), at, 0.22, rng.uniform(-0.3, 0.3))
add(thump(0.45, 95), 7.95, 0.22)              # 8th fold won't go
add(riser(1.9, 160, 640), 2.05, 0.05)         # beam to the Moon
add(thump(0.9, 55), 3.96, 0.22)               # Moon
for k, at in enumerate([16.3, 17.85, 18.85, 19.95, 20.55, 21.15, 21.8]):
    add(tap(440 * 2 ** (k / 12 * 2)), at, 0.12)  # rising taps per doubling
for at, pan in [(12.9, -0.2), (25.4, 0.2), (33.2, -0.2), (41.8, 0.2), (51.0, -0.2), (61.1, 0.2)]:
    add(whoosh(1.0), at - 0.4, 0.07, pan)
add(thump(0.5, 80), 41.2, 0.18)               # too thick to bend
add(riser(1.5, 200, 900), 58.6, 0.06)         # 23 -> 42 folds
add(thump(1.0, 50), 60.1, 0.24)               # past the Moon
add(chord(2.0), 67.6, 0.07)                   # "huge"

mix = np.stack([L, R], 1)
mix *= np.clip((DUR - t) / 0.1, 0, 1)[:, None]
peak = np.abs(mix).max(); print("bed peak", round(peak, 3))
sf.write(ROOT / "work/bed.wav", mix / max(1, peak / 0.9), SR)
