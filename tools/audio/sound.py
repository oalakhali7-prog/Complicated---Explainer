"""Procedural sound bed + effects (no external audio). Writes work/bed.wav (48 kHz stereo).
Cue times are narration times in seconds (from words.json / storyboard)."""
import numpy as np, soundfile as sf, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
SR, DUR = 48000, 2080 / 30
n = int(SR * DUR); t = np.arange(n) / SR
rng = np.random.default_rng(245)
L = np.zeros(n); R = np.zeros(n)

def env(t0, t1, fade=1.0):
    e = np.clip((t - t0) / fade, 0, 1) * np.clip((t1 - t) / fade, 0, 1)
    return e * e * (3 - 2 * e)

def lowpass(x, a):  # one-pole
    y = np.empty_like(x); acc = 0.0
    for i in range(len(x)): acc += a * (x[i] - acc); y[i] = acc
    return y

def add(sig, at, gain, pan=0.0):
    i = int(at * SR); sig = sig[: max(0, n - i)]
    L[i:i+len(sig)] += sig * gain * (1 - pan) ; R[i:i+len(sig)] += sig * gain * (1 + pan)

# 1. Ambient pad: soft detuned low chord (A1/E2/A2/C#3) with slow movement.
pad = np.zeros(n)
for f, g in [(55, 1.0), (82.41, 0.6), (110, 0.5), (138.59, 0.25), (164.81, 0.18)]:
    pad += g * (np.sin(2*np.pi*f*t) + 0.5*np.sin(2*np.pi*(f*1.003)*t + 1.3))
pad *= 0.55 + 0.45 * np.sin(2*np.pi*t/11.0)
noise = lowpass(rng.standard_normal(n), 0.02)
pad = pad / np.abs(pad).max() * 0.6 + noise / np.abs(noise).max() * 0.25
pad *= env(0, DUR, 2.5)
# warmer, slightly brighter during the heat build (32–42 s)
pad *= 1 + 0.5 * env(32.4, 42.5, 2.0)
L += pad * 0.10; R += pad * 0.10

# 2. Oven hum (mains-frequency transformer hum + harmonics), only when the oven is on screen.
hum = sum(g * np.sin(2*np.pi*f*t) for f, g in [(60, 0.6), (120, 1.0), (180, 0.35), (240, 0.2)])
hum *= (1 + 0.03 * np.sin(2*np.pi*0.7*t))
hum_env = env(0, 5.9, 0.4) + env(60.35, 68.65, 0.5)
L += hum * hum_env * 0.022; R += hum * hum_env * 0.022

# 3. Effects
def click(dur=0.09):
    tt = np.arange(int(SR*dur))/SR
    return (np.sin(2*np.pi*900*tt*np.exp(-tt*30)) * np.exp(-tt*55) + 0.4*rng.standard_normal(len(tt))*np.exp(-tt*120))

def whoosh(dur=0.9):
    m = int(SR*dur); tt = np.arange(m)/SR
    x = rng.standard_normal(m); a = 0.02 + 0.25 * np.sin(np.pi*tt/dur)**2
    y = np.empty(m); acc = 0.0
    for i in range(m): acc += a[i]*(x[i]-acc); y[i] = acc
    return y * np.sin(np.pi*tt/dur)**2 / 0.3

def thump(dur=0.5, f=70):
    tt = np.arange(int(SR*dur))/SR
    return np.sin(2*np.pi*f*tt*(1+0.5*np.exp(-tt*20))) * np.exp(-tt*9)

def bell(dur=0.7, f0=1318.5):
    tt = np.arange(int(SR*dur))/SR
    s = sum(g*np.sin(2*np.pi*f0*k*tt)*np.exp(-tt*d) for k, g, d in [(1, 1, 6), (2.76, 0.4, 9), (5.40, 0.2, 14), (8.93, 0.08, 20)])
    return s * np.minimum(1, tt/0.003) * np.clip((dur - tt)/0.15, 0, 1)

add(click(), 5.02, 0.20)                       # strike "It isn't"
add(whoosh(1.0), 5.30, 0.10, -0.2)             # to the chart
add(click(0.06), 11.92, 0.08, -0.3)            # peak marker
add(click(0.06), 13.28, 0.08, 0.3)             # oven marker
add(whoosh(1.2), 15.05, 0.08, 0.2)             # to the molecule
add(thump(0.8, 55), 24.3, 0.25)                # field switches on
add(whoosh(1.0), 26.9, 0.07, -0.2)             # into the crowd
# soft pulse each time the slowed field reverses (S4: ω = 2π·0.55 Hz from 28.48−0.2 s)
t0 = 28.28
for k in range(1, 30):
    tp = t0 + k / (2 * 0.55)
    if tp > 41.4: break
    add(thump(0.35, 90), tp, 0.07 + 0.04 * min(1, (tp - 32) / 8) * (tp > 32))
add(whoosh(1.0), 41.25, 0.08, 0.2)             # to the cross-sections
add(whoosh(1.0), 52.7, 0.08, -0.2)             # into the cavity
add(bell(0.65), 68.66, 0.16)                   # done: the oven's ding

mix = np.stack([L, R], 1)
mix *= np.clip((DUR - t) / 0.08, 0, 1)[:, None]  # no click at the very end
peak = np.abs(mix).max(); print("bed peak", peak)
sf.write(ROOT / "work/bed.wav", mix / max(1, peak / 0.9), SR)
