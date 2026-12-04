# Tonspur Clip 12 (Netzroller) – synthetisch, lizenzfrei
import numpy as np, wave
SR = 44100; DUR = 14.6
L = np.zeros(int(SR * DUR)); rng = np.random.default_rng(12)
B, DRINK, DANCE, DROP, C, END = 3.0, 4.6, 6.2, 8.0, 9.1, 11.6
SW0, SWP, NSW = 0.35, 0.56, 3
CORD = SW0 + 2 * SWP + SWP * 0.5 + 0.32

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

# A: Rallye mit Puls, Netzkante „plock“
beat(0, CORD, 120, 0.35)
for k in range(NSW):
    s0 = SW0 + k * SWP
    pock(s0 + 0.05, 0.4); pock(s0 + SWP * 0.5, 0.95)
add(CORD, (sweep(700, 250, 0.12) + noise(0.12) * 0.3) * envl(0.12, r=0.03), 0.9)
for k in [0.9, 1.15]: add(k, np.sin(2 * np.pi * 880 * tt(0.15)) * envl(0.15, r=0.05), 0.12)   # Akku-Piepsen
# B: Stille-Spannung – Herzschlag + leises Wackel-Quietschen
for t0 in np.arange(CORD + 0.3, DANCE, 0.75):
    add(t0, sweep(80, 40, 0.12) * envl(0.12, r=0.04), 0.7); add(t0 + 0.18, sweep(70, 35, 0.1) * envl(0.1, r=0.03), 0.5)
for t0 in np.arange(B, DANCE, 0.48): add(t0, np.sin(2 * np.pi * (1500 + 200 * np.sin(t0 * 4)) * tt(0.07)) * envl(0.07, r=0.03), 0.06)
# Trinkpause: Shaker + GLUCK
add(DRINK + 0.15, lp(noise(0.25), 0.3) * np.sin(np.pi * tt(0.25) / 0.25), 0.5)
for g in [5.0, 5.45]: add(g, sweep(420, 140, 0.16) * envl(0.16, r=0.08), 0.6)
# Balance-Akt: Power-up + Hops mit steigenden Plings
add(DANCE, sweep(60, 30, 0.6) * envl(0.6, r=0.2), 0.8)
for i, f in enumerate([784, 988, 1175, 1568]): add(DANCE + 0.05 + i * 0.06, np.sin(2 * np.pi * f * tt(0.4)) * envl(0.4, r=0.15), 0.15)
beat(DANCE, DROP, 132, 0.45)
for i in range(12):
    t0 = DANCE + (i + 0.5) * (DROP - DANCE) / 12
    add(t0, np.sin(2 * np.pi * (660 * 2 ** (i / 12)) * tt(0.15)) * envl(0.15, r=0.06), 0.16)
# Drop: kurzer Fall-Pfiff + Aufprall + Tusch
add(DROP, sweep(1400, 500, 0.4) * envl(0.4, a=0.02), 0.18)
add(DROP + 0.42, (sweep(160, 50, 0.25) + noise(0.25) * 0.4) * envl(0.25, r=0.07), 0.9)
x = tt(0.9); add(DROP + 0.6, sum(np.sin(2 * np.pi * f * x) for f in [392, 493.88, 587.33]) / 3 * envl(0.9, a=0.01, r=0.4), 0.45)
# C: „Sorry“ – frecher Boing + lockerer Beat
add(C + 0.35, np.sin(2 * np.pi * np.cumsum(300 + 120 * np.sin(2 * np.pi * 9 * tt(0.4))) / SR) * envl(0.4, r=0.15), 0.35)
add(C + 1.0, sweep(500, 1200, 0.15) * envl(0.15, r=0.06), 0.15)
beat(C, END, 100, 0.35)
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
