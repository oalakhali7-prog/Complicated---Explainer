"""Procedural sound bed + effects for noise-cancelling-headphones (no external audio).
Writes work/bed.wav (48 kHz stereo). Times are video times (s)."""
import numpy as np, soundfile as sf, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
SR, DUR = 48000, 2115 / 30
n = int(SR * DUR); t = np.arange(n) / SR
rng = np.random.default_rng(1027)
L = np.zeros(n); R = np.zeros(n)

def env(t0, t1, fin=0.6, fout=None):
    fout = fin if fout is None else fout
    e = np.clip((t - t0) / fin, 0, 1) * np.clip((t1 - t) / fout, 0, 1)
    return e * e * (3 - 2 * e)

def onepole(x, a):
    from scipy.signal import lfilter
    return lfilter([a], [1, a - 1], x)

def add(sig, at, gain, pan=0.0):
    i = int(at * SR); sig = sig[: max(0, n - i)]
    L[i:i+len(sig)] += sig * gain * (1 - pan); R[i:i+len(sig)] += sig * gain * (1 + pan)

# 1. Soft ambient pad (D minor-ish, slow movement)
pad = np.zeros(n)
for f, g in [(73.42, 1.0), (110.0, 0.55), (146.83, 0.4), (174.61, 0.22), (220.0, 0.15)]:
    pad += g * (np.sin(2*np.pi*f*t) + 0.5*np.sin(2*np.pi*f*1.004*t + 0.7))
pad *= 0.6 + 0.4 * np.sin(2*np.pi*t/13.0)
pad = pad / np.abs(pad).max()
pad *= env(0, DUR, 2.0, 1.5) * (1 - 0.6 * env(35.0, 39.3, 0.5, 0.8))  # dip during "Quiet."
L += pad * 0.07; R += pad * 0.07

# 2. Cabin hum: the noise the headphones cancel. Brown-ish noise + low engine tones.
brown = onepole(rng.standard_normal(n), 0.02); brown /= np.abs(brown).max()
tones = sum(g * np.sin(2*np.pi*f*t + p) for f, g, p in [(92, 1.0, 0), (184, 0.45, 1), (276, 0.2, 2)])
hum = 0.7 * brown + 0.35 * tones / 1.65
hum *= 1 + 0.06 * np.sin(2*np.pi*0.4*t)
hum_env = (env(0, 3.35, 0.05, 0.5) * 1.0          # loud until "silence"
           + env(3.3, 4.9, 0.3, 0.6) * 0.25
           + env(12.6, 35.0, 1.2, 0.45) * 0.9       # plane hum, cancelled at "cancel out"
           + env(48.3, 55.5, 0.8, 0.8) * 0.4)       # deep hum example
L += hum * hum_env * 0.10; R += hum * hum_env * 0.10

# 3. Effects
def click(dur=0.08, f=1400):
    tt = np.arange(int(SR*dur))/SR
    return np.sin(2*np.pi*f*tt) * np.exp(-tt*70) + 0.3*rng.standard_normal(len(tt))*np.exp(-tt*150)

def whoosh(dur=0.9):
    m = int(SR*dur); tt = np.arange(m)/SR
    y = onepole(rng.standard_normal(m), 0.12)
    return y * np.sin(np.pi*tt/dur)**2 / 0.25

def clink(f0):
    dur = 1.1; tt = np.arange(int(SR*dur))/SR
    s = sum(g*np.sin(2*np.pi*f0*k*tt)*np.exp(-tt*d) for k, g, d in [(1, 1, 5), (2.32, 0.5, 7), (4.25, 0.3, 11), (6.8, 0.12, 16)])
    return s * np.minimum(1, tt/0.002)

def tone(f, dur):
    tt = np.arange(int(SR*dur))/SR
    return (np.sin(2*np.pi*f*tt) + 0.3*np.sin(2*np.pi*2*f*tt)) * np.minimum(1, tt/0.02) * np.exp(-tt*2.2)

add(whoosh(1.0), 4.6, 0.10, -0.2)     # to the air
add(whoosh(1.0), 12.3, 0.09, 0.2)     # to the cutaway
add(click(), 16.52, 0.14, -0.3)       # outside mic on
add(click(0.08, 1800), 19.88, 0.12)   # chip on
add(whoosh(0.6), 22.0, 0.08, 0.3)     # flip
add(tone(587.3, 1.4), 34.96, 0.05)    # cancel
add(click(0.08, 2200), 40.0, 0.12, 0.3)  # inside mic on
add(whoosh(1.0), 43.6, 0.09, -0.2)    # the catch
add(clink(2350), 57.84, 0.07, -0.4)   # clinking cups
add(clink(2790), 58.12, 0.06, 0.4)
add(whoosh(1.0), 63.6, 0.09, 0.2)     # payoff
add(tone(293.7, 2.0), 68.6, 0.08)     # resolve
mix = np.stack([L, R], 1)
mix *= np.clip((DUR - t) / 0.5, 0, 1)[:, None]
sf.write(ROOT / "work/bed.wav", mix.astype(np.float32), SR)
print("bed", mix.shape, float(np.abs(mix).max()))
