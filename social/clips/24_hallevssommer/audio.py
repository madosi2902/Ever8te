# Tonspur Clip 24 (Halle vs. Sommer) – synthetisch, lizenzfrei
import numpy as np, wave
SR = 44100; DUR = 16.0
L = np.zeros(int(SR * DUR)); rng = np.random.default_rng(24)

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
def pock(t0, g=0.5): add(t0, sweep(900, 500, 0.05) * envl(0.05, r=0.012), g)
BALL, REACH, HAND, DRINK, POWER, HIT, IMPACT, PUNCH, END = 2.9, 5.7, 5.85, 6.0, 7.1, 8.3, 8.6, 9.8, 13.0
LAND = 3.9
# A: kalt (Zähneklappern + Wind) und heiß (Grillen) über lockerem Beat
beat(0, BALL, 100, 0.28)
for t0 in np.arange(0.4, 1.4, 0.07): add(t0, sweep(1800, 1200, 0.02) * envl(0.02, r=0.006), 0.25)
for t0 in np.arange(1.6, 2.7, 0.045): add(t0, np.sin(2 * np.pi * 4200 * tt(0.03)) * envl(0.03, r=0.012), 0.12)
blip(0.5, 500, 420, 0.25); blip(0.75, 600, 900, 0.25)
# B: Balltest – Fall, dumpfer Plumps plus Raketenpfiff
add(3.45, sweep(1100, 350, 0.45) * envl(0.45, a=0.03), 0.18)
add(LAND, sweep(120, 45, 0.2) * envl(0.2, r=0.07), 0.8); pock(LAND, 0.5)
add(LAND + 0.05, sweep(350, 2600, 0.7) * envl(0.7, r=0.4), 0.28)
beat(4.7, REACH, 100, 0.25)
# C: Shaker
add(HAND, (noise(0.06) - lp(noise(0.06), 0.3)) * envl(0.06, r=0.015), 0.6)
for g in [DRINK, 6.35, 6.65]: add(g, sweep(420, 140, 0.16) * envl(0.16, r=0.08), 0.6)
# D: Power-up, Doppelschlag, Zusammenprall
add(6.95, sweep(200, 1400, 0.45) * envl(0.45, r=0.3), 0.3)
beat(POWER, PUNCH, 128, 0.38)
add(HIT, (noise(0.05) - lp(noise(0.05), 0.2)) * envl(0.05, r=0.012), 0.8); pock(HIT, 0.7)
add(IMPACT, lp(noise(0.8), 0.15) * envl(0.8, r=0.25), 0.9); add(IMPACT, sweep(110, 35, 0.7) * envl(0.7, r=0.25), 0.8)
# E: Pointe
beat(PUNCH, END, 100, 0.24)
blip(PUNCH + 0.3, 500, 750, 0.3); blip(PUNCH + 0.9, 600, 900, 0.3)
for i, f in enumerate([392, 330]): add(11.7 + i * 0.28, np.sign(np.sin(2 * np.pi * f * tt(0.4))) * envl(0.4, r=0.2) * 0.4, 0.3)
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
