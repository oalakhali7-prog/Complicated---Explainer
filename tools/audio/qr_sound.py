"""Procedural sound bed + effects for the QR video (no external audio).
Cues come from the aligned narration (src/scenes/qr/words.json). Writes work/qr-code/bed.wav (48 kHz stereo)."""
import json, re, pathlib
import numpy as np, soundfile as sf
ROOT = pathlib.Path(__file__).resolve().parents[2]
SR, DUR = 48000, 2146 / 30
n = int(SR * DUR); t = np.arange(n) / SR
rng = np.random.default_rng(29)
L = np.zeros(n); R = np.zeros(n)
WORDS = json.load(open(ROOT / "src/scenes/qr/words.json"))

def W(word, k=1):
    norm = lambda w: re.sub(r"[^a-z0-9']", "", w.lower())
    hits = [w["start"] for w in WORDS if norm(w["word"]) == norm(word)]
    return hits[k - 1]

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

def tt(d): return np.arange(int(SR * d)) / SR

def click(d=0.08, f=1400):
    x = tt(d); return np.sin(2*np.pi*f*x*np.exp(-x*25)) * np.exp(-x*60) + 0.3*rng.standard_normal(len(x))*np.exp(-x*150)

def pop(f=520):
    x = tt(0.18); return np.sin(2*np.pi*f*x*(1 + 0.6*np.exp(-x*40))) * np.exp(-x*24)

def whoosh(d=0.9):
    m = int(SR*d); x = np.arange(m)/SR; nz = rng.standard_normal(m); a = 0.02 + 0.22*np.sin(np.pi*x/d)**2
    y = np.empty(m); acc = 0.0
    for i in range(m): acc += a[i]*(nz[i]-acc); y[i] = acc
    return y * np.sin(np.pi*x/d)**2 / 0.3

def tear(d=1.1):
    # paper tear: crackly bandpassed noise with irregular bursts
    m = int(SR*d); nz = rng.standard_normal(m)
    hp = nz - lowpass(nz, 0.25)
    grain = (rng.random(m) < 0.004).astype(float); grain = lowpass(grain, 0.05) * 40
    shape = np.clip(np.arange(m)/(0.05*SR), 0, 1) * np.exp(-np.arange(m)/(0.6*SR))
    return hp * (0.4 + grain) * shape

def scratch(d=0.45):
    m = int(SR*d); nz = rng.standard_normal(m); x = np.arange(m)/SR
    return (nz - lowpass(nz, 0.5)) * np.sin(np.pi*x/d) * (0.6 + 0.4*np.sin(2*np.pi*38*x))

def splat():
    x = tt(0.4); nz = lowpass(rng.standard_normal(len(x)), 0.08)
    return (nz/np.abs(nz).max() + 0.6*np.sin(2*np.pi*90*x)) * np.exp(-x*12)

def thump(d=0.5, f=65):
    x = tt(d); return np.sin(2*np.pi*f*x*(1 + 0.5*np.exp(-x*20))) * np.exp(-x*9)

def bell(f0=1046.5, d=0.8):
    x = tt(d)
    s = sum(g*np.sin(2*np.pi*f0*k*x)*np.exp(-x*dd) for k, g, dd in [(1, 1, 6), (2.0, 0.3, 9), (3.0, 0.12, 14)])
    return s * np.minimum(1, x/0.004) * np.clip((d - x)/0.15, 0, 1)

def beep(f=1760, d=0.11):
    x = tt(d); return np.sin(2*np.pi*f*x) * np.minimum(1, x/0.005) * np.clip((d - x)/0.02, 0, 1)

# 1. Ambient pad: airy D chord, slow movement, brighter in the repair moments.
pad = np.zeros(n)
for f, g in [(73.42, 1.0), (110, 0.6), (146.83, 0.45), (185.0, 0.22), (220, 0.16)]:
    pad += g * (np.sin(2*np.pi*f*t) + 0.5*np.sin(2*np.pi*f*1.004*t + 0.7))
pad *= 0.6 + 0.4*np.sin(2*np.pi*t/13.0)
nz = lowpass(rng.standard_normal(n), 0.015)
pad = pad/np.abs(pad).max()*0.6 + nz/np.abs(nz).max()*0.2
pad *= env(0, DUR, 2.0) * (1 + 0.35*env(44.6, 47.0, 0.8) + 0.4*env(65.6, DUR, 1.5))
L += pad*0.09; R += pad*0.09

# 2. Effects at the visual events
add(tear(), 0.35, 0.22, 0.2)
add(beep(1760), W("works.") - 0.02, 0.10); add(beep(2349), W("works.") + 0.1, 0.10)
add(whoosh(0.8), 8.7, 0.07, -0.2)
for k in range(8): add(pop(700 + 40*k), W("Lose") + 0.1 + k*0.17, 0.05, (k % 3 - 1)*0.3)
add(whoosh(0.9), 14.0, 0.07, 0.2)
for w in [("four,", 1), ("two", 1), ("seven.", 1)]: add(pop(560), W(*w), 0.12)
add(pop(420), W("thirteen."), 0.15)
add(whoosh(0.5), W("cover") + 0.05, 0.10, 0.1); add(thump(0.3, 110), W("cover") + 0.5, 0.12)
add(click(0.08, 1800), W("two", 3) + 0.05, 0.14)
add(bell(1318.5, 0.7), W("backup.") + 0.05, 0.06)
add(whoosh(0.9), 32.3, 0.07, -0.2)
add(whoosh(1.2), W("backup", 2) - 0.2, 0.05, 0.3)
add(whoosh(0.8), 40.5, 0.06, 0.2)
add(scratch(), W("scratch,"), 0.16, -0.2); add(splat(), W("stain"), 0.12, 0.2); add(tear(0.4), W("rip", 2), 0.2, -0.3)
for k, f in enumerate([1046.5, 1174.7, 1318.5, 1568.0]): add(bell(f, 0.6), W("works", 2) + 0.1 + k*0.38, 0.045)
add(whoosh(0.8), 46.7, 0.06, -0.2)
x = tt(1.6); add(np.sin(2*np.pi*(220 + 160*x/1.6)*x) * np.sin(np.pi*x/1.6)**2, W("thirty") - 0.2, 0.035)
add(bell(1568.0, 0.8), W("comes") + 0.1, 0.06)
add(whoosh(0.8), 52.2, 0.06, 0.2)
for k in range(3): add(click(0.07, 1500), W("They") + 0.15 + k*0.3, 0.12, (k - 1)*0.4)
add(whoosh(0.7), W("which") - 0.1, 0.06)
add(whoosh(0.8), 60.2, 0.06, -0.2)
add(thump(0.5, 70), W("logo") + 0.2, 0.22)
add(bell(1318.5, 0.8), W("hole.") + 0.1, 0.06); add(bell(1760, 0.8), W("hole.") + 0.25, 0.04)
add(whoosh(1.0), 65.3, 0.06, 0.2)
add(bell(587.3, 1.6), W("it.", 2) + 0.35 if len([w for w in WORDS if w["word"] == "it."]) > 1 else 70.9, 0.08)

mix = np.stack([L, R], 1)
mix *= np.clip((DUR - t)/0.08, 0, 1)[:, None]
peak = np.abs(mix).max(); print("bed peak", round(peak, 3))
sf.write(ROOT / "work/qr-code/bed.wav", mix / max(1, peak/0.9), SR)
