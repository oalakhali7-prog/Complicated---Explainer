"""Procedural sound bed + effects for 'Why ice floats' (no external audio).
Writes work/ice-floats/bed.wav (48 kHz stereo). Cue times are narration seconds (words.json)."""
import numpy as np, soundfile as sf, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
SR, DUR = 48000, 2190 / 30
n = int(SR * DUR); t = np.arange(n) / SR
rng = np.random.default_rng(917)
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

# 1. Cold ambient pad: open fifths on D with a slow shimmer; brightens at the end.
pad = np.zeros(n)
for f, g in [(73.42, 1.0), (110.0, 0.6), (146.83, 0.45), (220.0, 0.2), (293.66, 0.12)]:
    pad += g * (np.sin(2*np.pi*f*t) + 0.5*np.sin(2*np.pi*f*1.004*t + 0.7))
pad *= 0.6 + 0.4 * np.sin(2*np.pi*t/13.0)
air = onepole(rng.standard_normal(n), 0.03)
pad = pad / np.abs(pad).max() * 0.6 + air / np.abs(air).max() * 0.2
shimmer = sum(np.sin(2*np.pi*f*t) * (0.5 + 0.5*np.sin(2*np.pi*t/ p)) for f, p in [(587.3, 7.0), (880.0, 9.0), (1174.7, 11.0)]) / 3
pad += shimmer * 0.12 * (env(25.6, 37.5, 2.0) + env(66.0, DUR, 2.0))
pad *= env(0, DUR, 2.0)
L += pad * 0.09; R += pad * 0.09

# 2. Effects
def plop(f0=420, dur=0.35):
    tt = np.arange(int(SR*dur))/SR
    s = np.sin(2*np.pi*f0*tt*(1 + 1.6*np.exp(-tt*28))) * np.exp(-tt*14)
    return s + 0.15*rng.standard_normal(len(tt))*np.exp(-tt*60)

def hiss(dur=0.9):
    m = int(SR*dur); tt = np.arange(m)/SR
    x = rng.standard_normal(m); x = x - onepole(x, 0.25)  # high-passed noise
    return x * np.exp(-tt*3) * np.minimum(1, tt/0.02)

def whoosh(dur=0.9):
    m = int(SR*dur); tt = np.arange(m)/SR
    x = rng.standard_normal(m); a = 0.02 + 0.25*np.sin(np.pi*tt/dur)**2
    y = np.empty(m); acc = 0.0
    for i in range(m): acc += a[i]*(x[i]-acc); y[i] = acc
    return y * np.sin(np.pi*tt/dur)**2 / 0.3

def bell(f0=1760.0, dur=0.8):
    tt = np.arange(int(SR*dur))/SR
    s = sum(g*np.sin(2*np.pi*f0*k*tt)*np.exp(-tt*d) for k, g, d in [(1, 1, 6), (2.76, 0.35, 10), (5.4, 0.15, 16)])
    return s * np.minimum(1, tt/0.003) * np.clip((dur - tt)/0.15, 0, 1)

def crackle(t0, t1, rate=40, gain=0.12):
    k = int((t1 - t0) * rate)
    for _ in range(k):
        at = t0 + rng.random() * (t1 - t0); m = int(SR*0.012)
        c = rng.standard_normal(m) * np.exp(-np.arange(m)/SR*400)
        add(c, at, gain * (0.4 + 0.6*rng.random()), rng.uniform(-0.6, 0.6))

def thud(f=60, dur=0.5):
    tt = np.arange(int(SR*dur))/SR
    return np.sin(2*np.pi*f*tt*(1+0.4*np.exp(-tt*25))) * np.exp(-tt*8)

# Scene 1: drops (block hits liquid 0.38 s after release)
add(plop(380), 0.83, 0.22, -0.2)
add(plop(300), 4.83, 0.18); add(hiss(1.1), 4.85, 0.06)   # into molten iron
add(plop(520), 9.33, 0.22, 0.2)
add(whoosh(1.0), 10.6, 0.08)
add(whoosh(1.2), 15.8, 0.07, 0.2)                         # molecule -> crowd
# Scene 2: crystal tinkles as the lattice forms
pent = [1318.5, 1568.0, 1760.0, 1975.5, 2349.3, 2637.0]
for k in range(14):
    add(bell(pent[int(rng.integers(len(pent)))], 0.6), 25.9 + k * 0.17 + rng.random()*0.08, 0.035, rng.uniform(-0.6, 0.6))
add(bell(880.0, 1.0), 28.7, 0.06)                          # four neighbours
add(bell(1318.5, 0.8), 32.2, 0.05, -0.1)                   # the ring
add(bell(659.3, 1.4), 36.35, 0.07)                         # empty space
# Scene 3
add(whoosh(1.0), 37.2, 0.07, -0.2)
crackle(37.9, 39.6, 45, 0.10)                              # freezing in the glass
add(bell(1760.0, 0.5), 39.0, 0.04, 0.3)                    # +9 %
add(whoosh(0.9), 43.45, 0.07, 0.2)
add(plop(520), 44.73, 0.2)
# Scene 4: underwater swell
swell = onepole(rng.standard_normal(n), 0.004); swell /= np.abs(swell).max()
L += swell * env(46.8, 52.0, 0.8) * 0.12; R += swell * env(46.8, 52.0, 0.8) * 0.12
add(whoosh(1.0), 46.6, 0.07)
# Scene 5: winter wind, lid crackles
wind = onepole(rng.standard_normal(n), 0.012); wind /= np.abs(wind).max()
wind *= 0.6 + 0.4*np.sin(2*np.pi*t/3.7)
L += wind * env(51.9, 67.0, 1.0) * 0.10; R += np.roll(wind, 900) * env(51.9, 67.0, 1.0) * 0.10
add(whoosh(1.0), 51.7, 0.07)
crackle(55.2, 57.8, 30, 0.08)
# Scene 6: ice sinks and stacks
add(thud(50, 0.8), 61.95, 0.25)
for k in range(5):
    add(thud(70 - k*4, 0.5), 62.0 + k*0.78 + 0.55, 0.18)
# Scene 7: resolve
add(whoosh(1.1), 65.7, 0.06)
add(bell(1174.7, 1.6), 71.3, 0.07)

mix = np.stack([L, R], 1)
mix *= np.clip((DUR - t) / 0.08, 0, 1)[:, None]
peak = np.abs(mix).max(); print("bed peak", peak)
sf.write(ROOT / "work/ice-floats/bed.wav", mix / max(1, peak / 0.9), SR)
