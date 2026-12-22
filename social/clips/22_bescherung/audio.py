# Tonspur Clip 22 (Bescherung) – synthetisch, lizenzfrei
import numpy as np, wave
SR = 44100; DUR = 17.0
L = np.zeros(int(SR * DUR)); rng = np.random.default_rng(22)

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
G1, R1, G2, R2, G3, R3, ROOM, DRINK, POWER, MATCH, HIT, IMPACT, PUNCH, END = 2.2, 3.15, 4.0, 4.8, 5.6, 6.5, 7.4, 7.6, 8.5, 9.3, 10.05, 10.4, 11.5, 14.0
def bell(t0, f, g=0.2):
    x = tt(0.9); add(t0, (np.sin(2 * np.pi * f * x) + 0.5 * np.sin(2 * np.pi * f * 2.76 * x)) * envl(0.9, a=0.002, r=0.22), g)
def sleigh(start, stop, bpm, g=0.12):
    t = start
    while t < stop - 0.05: n = noise(0.09); add(t, (n - lp(n, 0.7)) * envl(0.09, r=0.03), g); t += 30 / bpm
def rip(t0, g=0.5):
    n = noise(0.3); m = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 38 * tt(0.3))); add(t0, (n - lp(n, 0.3)) * m * envl(0.3, r=0.12), g)
# A: gemütliche Glöckchen (eigene Tonfolge)
sleigh(0, G3, 104); beat(0, G3, 104, 0.2)
for i, f in enumerate([784, 988, 1175, 988, 880, 1047, 1319]): bell(0.05 + i * 60 / 208, f)
# B/C: Geschenke 1 und 2 – auspacken, trockener Blip
for g0, r0 in [(G1, R1), (G2, R2)]:
    blip(g0 + 0.02, 400, 600, 0.25); rip(r0); bell(r0 + 0.12, 784, 0.18); blip(r0 + 0.3, 420, 260, 0.25)
# D: Geschenk 3 – Trommelwirbel, Glanz
for i, t0 in enumerate(np.arange(G3 + 0.1, R3 - 0.05, 0.055)): add(t0, lp(noise(0.05), 0.35) * envl(0.05, r=0.02), 0.2 + 0.03 * i)
rip(R3, 0.6); add(R3, sweep(90, 40, 0.5) * envl(0.5, r=0.2), 0.6)
for i, f in enumerate([1047, 1319, 1568, 2093]): bell(R3 + i * 0.07, f, 0.25)
# E: Trinken, Power-up
for g in [DRINK, 7.95, 8.15]: add(g, sweep(420, 140, 0.16) * envl(0.16, r=0.08), 0.6)
add(8.35, sweep(200, 1400, 0.45) * envl(0.45, r=0.3), 0.3)
beat(POWER, IMPACT, 132, 0.38); sleigh(POWER, IMPACT, 132)
# F: Smash, Treffer am Baum, Stern fällt
n = noise(0.05); add(HIT, (n - lp(n, 0.2)) * envl(0.05, r=0.012), 0.8); pock(HIT, 0.7)
add(IMPACT, sweep(180, 60, 0.3) * envl(0.3, r=0.1), 0.5)
for i, f in enumerate([2093, 1760, 1568, 1319, 1175]): bell(IMPACT + i * 0.06, f, 0.16)
add(IMPACT + 0.15, sweep(1300, 350, 0.55) * envl(0.55, r=0.4), 0.18); pock(PUNCH - 0.35, 0.8)
# G: Pointe – kurze Stille, dann Omas Urteil
blip(PUNCH + 0.25, 500, 750, 0.35); blip(PUNCH + 0.42, 750, 1000, 0.35)
beat(PUNCH + 0.7, END, 104, 0.22); sleigh(PUNCH + 0.7, END, 104)
for i, f in enumerate([784, 988, 1175, 1568]): bell(PUNCH + 0.9 + i * 60 / 208, f)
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
