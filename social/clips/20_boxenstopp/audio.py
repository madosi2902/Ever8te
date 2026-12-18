# Tonspur Clip 20 (Boxenstopp) – synthetisch, lizenzfrei
import numpy as np, wave
SR = 44100; DUR = 15.3
L = np.zeros(int(SR * DUR)); rng = np.random.default_rng(20)

def add(t0, sig, g=1.0):
    i = int(t0 * SR); n = min(len(sig), len(L) - i)
    if n > 0: L[i:i + n] += sig[:n] * g
def tt(d): return np.arange(int(d * SR)) / SR
def envl(d, a=0.005, r=None):
    x = tt(d); e = np.minimum(1, x / a)
    return e * (np.exp(-x / r) if r else np.ones_like(x))
def sweep(f0, f1, d):
    x = tt(d); f = f0 * (f1 / f0) ** (x / d); return np.sin(2 * np.pi * np.cumsum(f) / SR)
def noise(d): return rng.standard_normal(int(d * SR))
def lp(x, k):
    y = np.zeros_like(x); a = 0.0
    for i in range(len(x)): a += k * (x[i] - a); y[i] = a
    return y
def kick(): return sweep(150, 45, 0.18) * envl(0.18, r=0.06)
def hat(): return (noise(0.04) - lp(noise(0.04), 0.5)) * envl(0.04, r=0.01)
def beat(start, stop, bpm, g):
    b = 60 / bpm; t = start
    while t < stop - 0.05: add(t, kick(), g); add(t + b / 2, hat(), g * 0.45); t += b
def blip(t0, f0, f1, g=0.35):
    x = tt(0.22); add(t0, np.sign(np.sin(2 * np.pi * np.cumsum(np.linspace(f0, f1, len(x))) / SR)) * envl(0.22, r=0.07) * 0.5, g)
ASK, STOP, GO, GIVE, HAND, DRINK, DONE, BACK, MATH, PUNCH, END = 2.6, 3.5, 3.6, 4.0, 4.2, 4.35, 5.4, 5.35, 7.2, 9.2, 12.3
def zoom(t0, d=0.3, up=True):  # Vorbeirauschen
    n = noise(d); x = tt(d); add(t0, lp(n, 0.25) * np.sin(np.pi * x / d) * (1 + 0.6 * np.sin(2 * np.pi * (30 if up else 22) * x)), 0.35)

# A: müder, langsamer Beat + Akku-Piepen
beat(0, STOP, 76, 0.3)
for t0 in [0.6, 1.6, 2.6]: blip(t0, 600, 500, 0.15)
blip(ASK, 320, 260, 0.3)
# C: Boxenstopp – Hupe, Rauschen, Ratschen, Stoppuhr-Ticks
add(STOP, sum(np.sign(np.sin(2 * np.pi * f * tt(0.35))) for f in [440, 554]) / 2 * envl(0.35, r=0.2), 0.25)
for t0 in [3.6, 3.7, 3.8, 4.45, 4.6, 4.75]: zoom(t0)
for t0 in np.arange(GO, DONE, 0.1): add(t0, sweep(3000, 2600, 0.015) * envl(0.015, r=0.005), 0.25)
for t0 in np.arange(3.9, 4.5, 0.07): add(t0, (noise(0.03) - lp(noise(0.03), 0.4)) * envl(0.03, r=0.008), 0.35)  # Schlagschrauber-Rattern
add(HAND, (noise(0.06) - lp(noise(0.06), 0.3)) * envl(0.06, r=0.015), 0.6)
for g in [DRINK, 4.75]: add(g, sweep(420, 140, 0.16) * envl(0.16, r=0.08), 0.6)
beat(STOP, DONE, 140, 0.35)
# D: Stoppuhr stoppt (Ding) + Power-up
add(DONE, sum(np.sin(2 * np.pi * f * tt(0.8)) for f in [1318.5, 1975.5]) / 2 * envl(0.8, r=0.25), 0.4)
add(5.1, sweep(200, 1400, 0.4) * envl(0.4, r=0.3), 0.25)
beat(DONE, MATH, 120, 0.35)
# E: Rechnung
blip(MATH + 0.05, 500, 700, 0.3); blip(MATH + 0.5, 500, 700, 0.3)
beat(MATH, PUNCH, 100, 0.28)
# F: Pointe – leere Stille, Uhr tickt laut, dann „NOCHMAL?“
for t0 in np.arange(PUNCH + 0.4, END, 1.0): add(t0, sweep(2200, 1800, 0.03) * envl(0.03, r=0.01), 0.4)
add(PUNCH + 0.4, sweep(700, 300, 0.5) * envl(0.5, r=0.3), 0.25)
blip(10.3, 500, 900, 0.4); blip(10.55, 600, 1000, 0.3)
beat(10.3, END, 96, 0.25)
# Endcard
x = tt(3.0); chord = sum(np.sin(2 * np.pi * f * x) for f in [523.25, 659.25, 783.99, 1046.5]) / 4
add(END, chord * envl(3.0, a=0.02, r=1.4), 0.45)
beat(END, DUR, 128, 0.3)
L = np.tanh(L * 1.3) * 0.85
fl = int(0.4 * SR); L[-fl:] *= np.linspace(1, 0, fl)
pcm = (L * 32767).astype(np.int16)
with wave.open('audio.wav', 'wb') as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes(np.column_stack([pcm, pcm]).ravel().tobytes())
print('ok')
