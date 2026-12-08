# Tonspur Clip 14 (Saitenriss) – synthetisch, lizenzfrei
import numpy as np, wave
SR = 44100; DUR = 15.65
L = np.zeros(int(SR * DUR)); rng = np.random.default_rng(14)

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
def pock(t0, g=0.8): add(t0, (np.sin(2 * np.pi * 1100 * tt(0.08)) + 0.6 * noise(0.08)) * envl(0.08, r=0.02), g)
def kick(): return sweep(150, 45, 0.18) * envl(0.18, r=0.06)
def hat(): return (noise(0.04) - lp(noise(0.04), 0.5)) * envl(0.04, r=0.01)
def beat(start, stop, bpm, g):
    b = 60 / bpm; t = start
    while t < stop - 0.05: add(t, kick(), g); add(t + b / 2, hat(), g * 0.45); t += b
def whistle(t0, d, g=0.25):
    x = tt(d); f = 2400 + 120 * np.sin(2 * np.pi * 28 * x)
    add(t0, np.sin(2 * np.pi * np.cumsum(f) / SR) * envl(d, a=0.01) * np.minimum(1, (d - x) / 0.03), g)
SNAP, B, TOSS, UP, P, C, H, END = 1.70, 3.4, 3.72, 4.3, 5.3, 6.3, 10.95, 12.65
SWP = 0.48; R1, R2 = (0.5, 3), (6.4, 9)

# A: Rallye, 3 Schläge, beim dritten reißt die Saite
beat(0.0, SNAP, 125, 0.4)
for k in range(R1[1]):
    s0 = R1[0] + k * SWP
    pock(s0 + 0.12, 0.45)
    if k < 2: pock(s0 + SWP * 0.5, 0.9)
# PLING: hohe, „schwingende“ Saite, fällt ab
x = tt(0.9); f = np.linspace(1900, 700, len(x)) * (1 + 0.04 * np.sin(2 * np.pi * 30 * x))
add(SNAP, np.sin(2 * np.pi * np.cumsum(f) / SR) * envl(0.9, a=0.002, r=0.25), 0.55)
add(SNAP, noise(0.05) * envl(0.05, r=0.01), 0.4)
# Ball tröpfelt aus (dumpfe Aufpraller)
for i, k in enumerate([0.69, 1.05, 1.3, 1.45]): add(SNAP + k, lp(noise(0.06), 0.2) * envl(0.06, r=0.015), 0.6 / (i + 1))
# B: Wusch beim Wegwerfen, Rascheln in der Tasche, GLUCK
add(TOSS, lp(noise(0.45), 0.4) * np.sin(np.pi * tt(0.45) / 0.45), 0.5)
add(TOSS, sweep(800, 300, 0.4) * envl(0.4, r=0.15), 0.1)
add(3.95, lp(noise(0.35), 0.25) * np.sin(np.pi * tt(0.35) / 0.35), 0.45)
add(UP, sweep(300, 1200, 0.12) * envl(0.12, r=0.05), 0.3)
for g in [4.45, 4.8]: add(g, sweep(420, 140, 0.16) * envl(0.16, r=0.08), 0.6)
# Power-up
add(P, sweep(60, 30, 0.6) * envl(0.6, r=0.2), 0.8)
for i, f in enumerate([784, 988, 1175, 1568]): add(P + 0.05 + i * 0.06, np.sin(2 * np.pi * f * tt(0.4)) * envl(0.4, r=0.15), 0.15)
beat(P, C, 132, 0.45)
add(C - 0.2, lp(noise(0.4), 0.5) * np.sin(np.pi * tt(0.4) / 0.4), 0.3)
# C: Rallye mit Schläger 2
beat(C, H, 125, 0.5)
for k in range(R2[1]):
    s0 = R2[0] + k * SWP
    pock(s0 + 0.12, 0.45)
    pock(s0 + SWP * 0.5, 0.95)
    add(s0 + SWP * 0.5 + 0.02, sweep(500, 2500, 0.2) * envl(0.2, r=0.08), 0.12)
    add(s0 + SWP * 0.5 + 0.02, np.sin(2 * np.pi * (660 * 2 ** (k / 12)) * tt(0.18)) * envl(0.18, r=0.07), 0.16)
# H: lockerer Beat + Schlürfen
beat(H, END, 96, 0.35)
add(11.65, lp(noise(0.7), 0.12) * np.sin(np.pi * tt(0.7) / 0.7), 0.5)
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
