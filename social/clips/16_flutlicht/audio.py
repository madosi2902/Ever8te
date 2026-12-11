# Tonspur Clip 16 (Matchtiebreak um 22 Uhr) – synthetisch, lizenzfrei
import numpy as np, wave
SR = 44100; DUR = 15.3
L = np.zeros(int(SR * DUR)); rng = np.random.default_rng(16)
OFF, DRINK, P, C, WIN, H, END = 2.8, 3.9, 4.9, 5.9, 9.55, 10.7, 12.3
SW0, SWP, NSW = 6.0, 0.5, 7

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
def hum(t0, d, g):  # Brummen der Hallenlampen
    x = tt(d); add(t0, (np.sin(2 * np.pi * 100 * x) + 0.4 * np.sin(2 * np.pi * 200 * x)) * np.minimum(1, x / 0.05), g)

# A: Halle – Lampen brummen, Uhr tickt, müdes Ächzen, Akku piepst
hum(0, OFF, 0.05)
for k in np.arange(0.1, OFF, 0.5): add(k, (np.sin(2 * np.pi * 2000 * tt(0.02)) + noise(0.02) * 0.3) * envl(0.02, r=0.005), 0.25)
x = tt(1.2); add(1.2, lp(2 * ((x * np.linspace(200, 120, len(x))) % 1) - 1, 0.07) * np.sin(np.pi * x / 1.2), 0.7)
for k in [1.0, 1.25]: add(k, np.sin(2 * np.pi * 880 * tt(0.15)) * envl(0.15, r=0.05), 0.12)
# B: KLICK + Licht geht aus (Abwärts-Sweep), Stille, Shaker-Rascheln, GLUCK
add(OFF, (np.sin(2 * np.pi * 1800 * tt(0.03)) + noise(0.03)) * envl(0.03, r=0.006), 0.8)
add(OFF + 0.02, sweep(400, 50, 0.5) * envl(0.5, r=0.2), 0.45)
add(3.6, lp(noise(0.2), 0.3) * np.sin(np.pi * tt(0.2) / 0.2), 0.5)
for g in [DRINK, 4.3]: add(g, sweep(420, 140, 0.16) * envl(0.16, r=0.08), 0.6)
# Power-up
add(P, sweep(60, 30, 0.6) * envl(0.6, r=0.2), 0.8)
for i, f in enumerate([784, 988, 1175, 1568]): add(P + 0.05 + i * 0.06, np.sin(2 * np.pi * f * tt(0.4)) * envl(0.4, r=0.15), 0.15)
beat(P, C, 132, 0.45)
# C: Ballwechsel im Dunkeln – Pocks, jeder Rückschlag mit „Wusch“
beat(C, WIN, 120, 0.5)
for k in range(NSW):
    s0 = SW0 + k * SWP
    pock(s0 + 0.02, 0.45)
    pock(s0 + SWP * 0.5, 0.95)
    add(s0 + SWP * 0.5 + 0.02, sweep(500, 2500, 0.2) * envl(0.2, r=0.08), 0.14)
# W: Gewinnschlag + Akkord
add(WIN, sum(np.sin(2 * np.pi * f * tt(1.0)) for f in [659.25, 783.99, 987.77]) / 3 * envl(1.0, r=0.4), 0.5)
# H: Licht flackert an (Klicks + Brummen), Schlürfen
for k in [0, 0.105, 0.175, 0.245]: add(H + k, (np.sin(2 * np.pi * 1800 * tt(0.02)) + noise(0.02)) * envl(0.02, r=0.005), 0.4)
hum(H, END - H, 0.05)
beat(H + 0.4, END, 96, 0.35)
add(11.35, lp(noise(0.7), 0.12) * np.sin(np.pi * tt(0.7) / 0.7), 0.5)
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
