# Tonspur Clip 9 (Matchball abwehren) – synthetisch, lizenzfrei
import numpy as np, wave
SR = 44100; DUR = 15.45
L = np.zeros(int(SR * DUR)); rng = np.random.default_rng(9)
B, P, C, D, H, END = 2.7, 4.2, 5.3, 9.75, 11.15, 12.45
SW0, SWP, NSW = 5.35, 0.48, 9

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

# A: Matchball – Herzschlag + müdes Ächzen
for k in np.arange(0.1, B, 0.62):
    add(k, sweep(70, 45, 0.12) * envl(0.12, r=0.05), 0.7); add(k + 0.16, sweep(60, 40, 0.1) * envl(0.1, r=0.04), 0.5)
x = tt(1.2); add(0.8, lp(2 * ((x * np.linspace(200, 120, len(x))) % 1) - 1, 0.07) * np.sin(np.pi * x / 1.2), 0.7)
for k in [0.55, 0.9]: add(k, np.sin(2 * np.pi * 880 * tt(0.15)) * envl(0.15, r=0.05), 0.12)   # Akku-Piepsen
# B: Shaker + GLUCK
add(2.9, lp(noise(0.2), 0.3) * np.sin(np.pi * tt(0.2) / 0.2), 0.5)
for g in [3.15, 3.5]: add(g, sweep(420, 140, 0.16) * envl(0.16, r=0.08), 0.6)
# Power-up
add(P, sweep(60, 30, 0.6) * envl(0.6, r=0.2), 0.8)
for i, f in enumerate([784, 988, 1175, 1568]): add(P + 0.05 + i * 0.06, np.sin(2 * np.pi * f * tt(0.4)) * envl(0.4, r=0.15), 0.15)
beat(P, C, 132, 0.45)
# C: Rallye – Pocks im Takt, Pling pro abgewehrtem Matchball, Beat
beat(C, D, 125, 0.5)
for k in range(NSW):
    s0 = SW0 + k * SWP
    pock(s0 + 0.12, 0.45)                      # Gegner-Schlag
    pock(s0 + SWP * 0.5, 0.95)                 # ihr Return
    add(s0 + SWP * 0.5 + 0.02, np.sin(2 * np.pi * (660 * 2 ** (k / 12)) * tt(0.18)) * envl(0.18, r=0.07), 0.18)
add(SW0, sweep(300, 900, NSW * SWP) * envl(NSW * SWP, a=0.3) * 0.5, 0.1)
# D: Gegner zerfließt – trauriges Posaunen-Wah
for i, f in enumerate([392, 370, 349, 330]):
    d = 0.24 if i < 3 else 0.55; x = tt(d)
    sig = lp(2 * ((x * f * (1 + 0.01 * np.sin(2 * np.pi * 6 * x))) % 1) - 1, 0.08) * envl(d, a=0.02) * np.minimum(1, (d - x) / 0.05)
    add(D + 0.1 + i * 0.24, sig, 0.5)
# H: gemütlicher Beat + Schlürfen
beat(H, END, 96, 0.35)
add(11.5, lp(noise(0.7), 0.12) * np.sin(np.pi * tt(0.7) / 0.7), 0.5)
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
