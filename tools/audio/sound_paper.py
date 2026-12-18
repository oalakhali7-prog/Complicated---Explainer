"""Procedural sound bed + effects for the paper-folding video (no external audio).
Writes work/bed.wav (48 kHz stereo). Cue times are narration seconds (words.json / storyboard)."""
import numpy as np, soundfile as sf, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
SR, DUR = 48000, 2415 / 30
n = int(SR * DUR); t = np.arange(n) / SR
rng = np.random.default_rng(2002)
L = np.zeros(n); R = np.zeros(n)

def env(t0, t1, fade=1.0):
    e = np.clip((t - t0) / fade, 0, 1) * np.clip((t1 - t) / fade, 0, 1)
    return e * e * (3 - 2 * e)

def lowpass(x, a):
    y = np.empty_like(x); acc = 0.0
    for i in range(len(x)): acc += a * (x[i] - acc); y[i] = acc
    return y

def add(sig, at, gain, pan=0.0):
    i = int(at * SR); sig = sig[: max(0, n - i)]
    L[i:i+len(sig)] += sig * gain * (1 - pan); R[i:i+len(sig)] += sig * gain * (1 + pan)

# 1. Pad: D major-ish open chord (D2 A2 D3 F#3), slow swell; brighter during the climb (20.8-32.3 s).
pad = np.zeros(n)
for f, g in [(73.42, 1.0), (110.0, 0.6), (146.83, 0.45), (185.0, 0.2), (220.0, 0.15)]:
    pad += g * (np.sin(2*np.pi*f*t) + 0.5*np.sin(2*np.pi*f*1.004*t + 0.7))
pad *= 0.6 + 0.4 * np.sin(2*np.pi*t/13.0)
air = lowpass(rng.standard_normal(n), 0.015)
pad = pad / np.abs(pad).max() * 0.6 + air / np.abs(air).max() * 0.2
pad *= env(0, DUR, 2.0) * (1 + 0.6 * env(20.8, 32.6, 3.0))
L += pad * 0.09; R += pad * 0.09

def swish(dur=0.45):  # paper fold: filtered noise with a soft crinkle
    m = int(SR*dur); tt = np.arange(m)/SR
    x = rng.standard_normal(m); a = 0.05 + 0.35*np.sin(np.pi*tt/dur)**2
    y = np.empty(m); acc = 0.0
    for i in range(m): acc += a[i]*(x[i]-acc); y[i] = acc
    crinkle = (rng.random(m) > 0.997) * rng.standard_normal(m) * 2.5
    return (y + lowpass(crinkle, 0.3)) * np.sin(np.pi*tt/dur)**1.5 / 0.4

def whoosh(dur=0.9):
    m = int(SR*dur); tt = np.arange(m)/SR
    x = rng.standard_normal(m); a = 0.02 + 0.2*np.sin(np.pi*tt/dur)**2
    y = np.empty(m); acc = 0.0
    for i in range(m): acc += a[i]*(x[i]-acc); y[i] = acc
    return y * np.sin(np.pi*tt/dur)**2 / 0.3

def thump(dur=0.6, f=60):
    tt = np.arange(int(SR*dur))/SR
    return np.sin(2*np.pi*f*tt*(1+0.5*np.exp(-tt*20))) * np.exp(-tt*8)

def tick(dur=0.05, f=2200):
    tt = np.arange(int(SR*dur))/SR
    return np.sin(2*np.pi*f*tt) * np.exp(-tt*90)

def bell(dur=1.2, f0=880.0):
    tt = np.arange(int(SR*dur))/SR
    s = sum(g*np.sin(2*np.pi*f0*k*tt)*np.exp(-tt*d) for k, g, d in [(1, 1, 3.5), (2.0, 0.35, 5), (3.01, 0.15, 8), (4.2, 0.06, 12)])
    return s * np.minimum(1, tt/0.004) * np.clip((dur - tt)/0.2, 0, 1)

# S1: quick ticks as the counter climbs, thump when the column hits the Moon, whoosh back down.
for kk in range(1, 43):
    tk = 0.4 + (3.95 - 0.4) * np.sqrt(kk / 42)  # inverse of the ease-in counter
    add(tick(0.04, 1800 + kk * 20), tk, 0.05)
add(thump(0.9, 55), 4.0, 0.32)
add(whoosh(0.9), 4.8, 0.08, -0.2)
add(thump(0.5, 90), 5.7, 0.12)               # "stuck at ~7" card
# scene transitions (restrained)
for at in [7.55, 20.65, 32.7, 40.35, 47.95, 60.3, 72.1]:
    add(whoosh(0.8), at, 0.06, 0.15)
# S2: paper slides in
add(swish(0.6), 7.75, 0.10)
# S3: one swish per fold (ends on the spoken count)
for a, b in [(11.95, 12.95), (14.15, 15.0), (15.25, 15.95), (16.1, 16.6), (16.88, 17.56)]:
    add(swish(b - a + 0.1), a, 0.14, -0.1)
add(thump(0.4, 120), 19.35, 0.08)            # x2 badge
# S4: soft ticks per fold, thump at the Moon
def k_at(tt):
    xs, ys = [20.8, 22.4, 27.3, 30.05, 32.15], [5, 9, 27, 27, 42]
    return np.interp(tt, xs, ys)
prev = 5
for tt in np.arange(20.8, 32.2, 0.005):
    k = int(k_at(tt))
    if k > prev:
        add(tick(0.04, 1500 + k * 25), tt, 0.035); prev = k
add(thump(0.9, 55), 32.2, 0.3)
# S5: six fold swishes
for a in [34.3, 35.15, 36.0, 36.85, 37.7, 38.55]:
    add(swish(0.6), a, 0.10, 0.1)
# S6: block lands; failed bend knocks
add(thump(0.5, 80), 40.55, 0.14)
add(thump(0.3, 140), 46.62, 0.12); add(thump(0.3, 150), 46.8, 0.07)
# S7: draw-in swish, bar clicks
add(swish(1.4), 49.7, 0.07)
for a in [56.55, 57.2, 57.85, 58.5]:
    add(thump(0.25, 160 + (a - 56) * 40), a, 0.1)
# S8: chime at twelve folds
add(bell(1.4, 880), 69.08, 0.12)
# S9: end tone
add(bell(2.5, 587.33), 78.6, 0.10)

mix = np.stack([L, R], 1)
mix *= np.clip((DUR - t) / 0.3, 0, 1)[:, None]
peak = np.abs(mix).max(); print("bed peak", peak)
sf.write(ROOT / "work/bed.wav", mix / max(1, peak / 0.9), SR)
