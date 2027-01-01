# Tonspur Clip 25 (Vorsätze 2027) – synthetisch, lizenzfrei
import numpy as np, wave
SR = 44100; DUR = 17.6
L = np.zeros(int(SR * DUR)); rng = np.random.default_rng(25)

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
N1, N2, C, HAND, DRINK, POWER, E, F, TICK, END = 3.05, 3.95, 4.95, 7.35, 7.5, 8.4, 9.1, 11.6, 13.5, 14.6
def scratch(t0, g=0.3): add(t0, (noise(0.2) - lp(noise(0.2), 0.35)) * envl(0.2, a=0.03, r=0.09), g)
def thud(t0): pock(t0, 0.7); add(t0 + 0.2, lp(noise(0.25), 0.12) * envl(0.25, r=0.07), 1.3); add(t0 + 0.2, sweep(160, 60, 0.2) * envl(0.2, r=0.07), 0.5)
# A: fröhlicher Jahresstart, Stift auf Papier
beat(0, 2.5, 110, 0.28)
for i, t0 in enumerate([0.45, 0.85, 1.25, 1.65]): scratch(t0, 0.25); blip(t0, 500 + 90 * i, 620 + 90 * i, 0.25)
# B: zweimal Netz, durchgestrichen
thud(N1); thud(N2); scratch(N2 + 0.45, 0.45)
for i, f in enumerate([330, 262]): add(N2 + 0.5 + i * 0.2, np.sign(np.sin(2 * np.pi * f * tt(0.25))) * envl(0.25, r=0.12) * 0.4, 0.3)
# C: Meckern
blip(C + 0.1, 400, 330, 0.3)
for t0 in np.arange(5.35, 6.7, 0.125): blip(t0, 260 + 90 * rng.random(), 200 + 200 * rng.random(), 0.26)
scratch(6.1, 0.45)
# D: Shaker
add(HAND, (noise(0.06) - lp(noise(0.06), 0.3)) * envl(0.06, r=0.015), 0.6)
for g in [DRINK + 0.05, 7.85]: add(g, sweep(420, 140, 0.16) * envl(0.16, r=0.08), 0.6)
add(POWER - 0.15, sweep(200, 1400, 0.45) * envl(0.45, r=0.3), 0.3)
# E: acht Sätze im Zeitraffer
beat(POWER, F, 150, 0.38)
SWP = (F - 0.1 - E) / 8
for i in range(8):
    h = E + (i + 0.5) * SWP
    add(h, (noise(0.05) - lp(noise(0.05), 0.2)) * envl(0.05, r=0.012), 0.5); pock(h, 0.7); pock(E + i * SWP, 0.3); blip(E + i * SWP, 440 * 2 ** (i / 12), 480 * 2 ** (i / 12), 0.18)
# F: Pointe
scratch(F + 0.1, 0.45)
for i, f in enumerate([349, 311, 262]): add(F + 0.4 + i * 0.25, np.sign(np.sin(2 * np.pi * f * tt(0.3))) * envl(0.3, r=0.15) * 0.4, 0.28)
blip(12.75, 600, 1000, 0.35); blip(12.95, 800, 1200, 0.3)
for i, f in enumerate([784, 1047, 1319]): add(TICK + i * 0.07, np.sin(2 * np.pi * f * tt(0.5)) * envl(0.5, r=0.2), 0.28)
beat(12.75, END, 120, 0.25)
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
