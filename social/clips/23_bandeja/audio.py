# Tonspur Clip 23 (Bandeja oder Smash, Lern-Clip Padel) – synthetisch, lizenzfrei
import numpy as np, wave
SR = 44100; DUR = 17.8
L = np.zeros(int(SR * DUR)); rng = np.random.default_rng(23)
A1, A2, A3, M, END = 2.0, 5.2, 9.2, 11.8, 14.8
L0, CON, CON3 = 0.15, 1.15, 1.05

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
def pock(t0, g=0.8, f=1100, d=0.08): add(t0, (np.sin(2 * np.pi * f * tt(d)) + 0.6 * noise(d)) * envl(d, r=d / 4), g)
def kick(): return sweep(150, 45, 0.18) * envl(0.18, r=0.06)
def hat(): return (noise(0.04) - lp(noise(0.04), 0.5)) * envl(0.04, r=0.01)
def beat(start, stop, bpm, g):
    b = 60 / bpm; t = start
    while t < stop - 0.05: add(t, kick(), g); add(t + b / 2, hat(), g * 0.45); t += b
def hopsnd(t0, d=0.3, g=0.35): add(t0, sweep(300, 900, d) * envl(d, a=0.01) * np.sin(np.pi * tt(d) / d), g)
def land(t0, g=0.7): add(t0, (sweep(120, 50, 0.1) + 0.4 * noise(0.1)) * envl(0.1, r=0.03), g)
def buzz(t0): x = tt(0.45); add(t0, np.sign(np.sin(2 * np.pi * 110 * x)) * envl(0.45, a=0.01) * np.minimum(1, (0.45 - x) / 0.05), 0.18)
def ding(t0):
    for i, f in enumerate([1046.5, 1318.5, 1568]): add(t0 + i * 0.07, np.sin(2 * np.pi * f * tt(0.5)) * envl(0.5, r=0.18), 0.18)

def whoosh(t0, d=0.3, g=0.4): add(t0, lp(noise(d), 0.4) * np.sin(np.pi * tt(d) / d), g)
def steps(t0, t1):
    t = t0
    while t < t1: land(t, 0.3); t += 0.13
def lob(t0, d=1.0): add(t0, sweep(500, 1100, d / 2) * envl(d / 2, a=0.05) * np.sin(np.pi * tt(d / 2) / (d / 2)), 0.12)
def glass(t0, g=0.3):
    for f in [1900, 2750, 3600]: add(t0, np.sin(2 * np.pi * f * tt(0.25)) * envl(0.25, r=0.06), g / 2)
# Hook
beat(0, A2, 112, 0.35)
pock(0.1, 0.7, f=700); lob(0.1, 1.2)
add(0.9, sweep(500, 800, 0.2) * envl(0.2, a=0.02, r=0.1), 0.25)
# 1: Smash von hinten, Ball kommt vom Glas zurueck
pock(A1 + L0, 0.7, f=700); lob(A1 + L0); steps(A1 + 0.4, A1 + 0.92)
pock(A1 + CON, 1.0, f=800); pock(A1 + 1.4, 0.4, f=500, d=0.05); glass(A1 + 1.58); buzz(A1 + 1.62)
pock(A1 + 2.1, 0.8, f=750); pock(A1 + 2.55, 0.4, f=500, d=0.05)
# 2: Bandeja, Zeitlupe
def real(s): return s if s < 0.95 else (0.95 + (s - 0.95) / 0.4 if s < 1.4 else 0.95 + 0.45 / 0.4 + (s - 1.4))
whoosh(A2 - 0.2, 0.4, 0.3)
pock(A2 + L0, 0.7, f=700); lob(A2 + L0); steps(A2 + 0.4, A2 + 0.92)
add(A2 + 0.95, sweep(400, 120, 0.5) * envl(0.5, r=0.25), 0.4)
x = tt(1.1); add(A2 + 0.95, np.sin(2 * np.pi * 55 * x) * np.sin(np.pi * x / 1.1), 0.35)
pock(A2 + real(CON), 1.0, f=600, d=0.2); whoosh(A2 + real(CON), 0.6, 0.35)
pock(A2 + real(1.72), 0.4, f=500, d=0.05); glass(A2 + real(1.84), 0.12)
steps(A2 + real(1.52), A2 + real(2.2)); ding(A2 + real(2.0))
beat(A2 + real(1.4), A3, 128, 0.4)
# 3: kurzer Lob, Smash
whoosh(A3 - 0.2, 0.4, 0.3)
beat(A3, M, 128, 0.4)
pock(A3 + L0, 0.7, f=700); lob(A3 + L0, 0.8)
pock(A3 + CON3, 1.2, f=650, d=0.18); land(A3 + CON3, 0.8); pock(A3 + 1.25, 0.6, f=450, d=0.08); whoosh(A3 + 1.25, 0.5, 0.5); ding(A3 + 1.45)
# Faustregel + Trinkpause
whoosh(M - 0.2, 0.4, 0.3)
beat(M, END, 96, 0.3)
for g in [M + 1.2, M + 1.6]: add(g, sweep(420, 140, 0.16) * envl(0.16, r=0.08), 0.6)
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
