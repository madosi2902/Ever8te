# Tonspur Clip 11 (Split-Step, Lern-Clip) – synthetisch, lizenzfrei
import numpy as np, wave
SR = 44100; DUR = 17.6
L = np.zeros(int(SR * DUR)); rng = np.random.default_rng(11)
A1, A2, A3, M, END = 2.0, 4.8, 7.6, 11.8, 14.6
HIT, CON, AIR = 0.9, 1.45, 0.3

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

# Hook: Wippen, Quietschen der Schuhe
beat(0, A3, 112, 0.35)
for k in [0.4, 1.2]: add(k, sweep(2500, 3200, 0.07) * envl(0.07, r=0.03), 0.08)
# Versuch 1 (zu früh) und 2 (zu spät) – Echtzeit
for t0, J in [(A1, 0.2), (A2, 1.12)]:
    pock(t0 + 0.1, 0.5)                      # eigener Schlag vorher
    hopsnd(t0 + J); land(t0 + J + AIR)
    pock(t0 + HIT, 0.9)                      # Gegner trifft
    add(t0 + CON - 0.05, lp(noise(0.35), 0.4) * np.sin(np.pi * tt(0.35) / 0.35), 0.5)   # Ball zischt vorbei
    buzz(t0 + 1.6)
# Versuch 3 (genau richtig) – Zeitlupe: tiefere, gedehnte Klänge
def real(s): return s if s < 0.6 else (0.6 + (s - 0.6) / 0.45 if s < 1.68 else 3.0 + (s - 1.68))
add(A3 - 0.2, lp(noise(0.4), 0.5) * np.sin(np.pi * tt(0.4) / 0.4), 0.3)   # Wisch
pock(A3 + 0.1, 0.5)
add(A3 + 0.6, sweep(400, 120, 0.5) * envl(0.5, r=0.25), 0.4)          # Zeitlupe an
x = tt(2.4); add(A3 + 0.6, np.sin(2 * np.pi * 55 * x) * np.sin(np.pi * x / 2.4) * (0.6 + 0.4 * np.sin(2 * np.pi * 1.2 * x)), 0.35)   # Herzschlag-Drone
hopsnd(A3 + real(0.75), d=0.66, g=0.3)
pock(A3 + real(HIT), 0.9, f=550, d=0.25)
land(A3 + real(0.75 + AIR), 0.8)
pock(A3 + real(CON), 1.0, f=700, d=0.22)
ding(A3 + real(CON) + 0.15)
add(A3 + 3.0, sweep(120, 400, 0.3) * envl(0.3, r=0.15), 0.3)          # Zeitlupe aus
beat(A3 + 3.0, M, 128, 0.45)
# Merksatz + Trinkpause
add(M - 0.2, lp(noise(0.4), 0.5) * np.sin(np.pi * tt(0.4) / 0.4), 0.3)
beat(M, END, 96, 0.3)
add(M + 0.75, lp(noise(0.2), 0.3) * np.sin(np.pi * tt(0.2) / 0.2), 0.5)
for g in [M + 1.0, M + 1.4]: add(g, sweep(420, 140, 0.16) * envl(0.16, r=0.08), 0.6)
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
