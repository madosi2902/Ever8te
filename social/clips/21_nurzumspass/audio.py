# Tonspur Clip 21 (Nur zum Spaß) – synthetisch, lizenzfrei
import numpy as np, wave
SR = 44100; DUR = 15.4
L = np.zeros(int(SR * DUR)); rng = np.random.default_rng(21)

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
MODE, HAND, DRINK, POWER, HIT, IMPACT, PUNCH, END = 3.0, 5.6, 5.75, 6.7, 7.75, 8.05, 9.3, 12.4

# A: gemütlicher Sonntags-Beat, lockeres Ballgeräusch
beat(0, MODE, 92, 0.25)
for t0 in [0.3, 1.0, 1.7, 2.4]: pock(t0, 0.35)
blip(0.55, 500, 650, 0.25); blip(1.65, 650, 800, 0.25)
# B: Turniermodus – Plattenkratzer, harter Beat, „COME ON“-Stampfer
add(MODE - 0.05, lp(noise(0.25), 0.3) * envl(0.25, r=0.1), 0.5)
add(MODE, sweep(90, 40, 0.5) * envl(0.5, r=0.2), 0.7)
beat(MODE, 5.45, 150, 0.4)
for t0 in [3.25, 3.9, 4.45, 5.0]: add(t0, (noise(0.08) - lp(noise(0.08), 0.2)) * envl(0.08, r=0.03), 0.45)
# C: Shaker
add(HAND, (noise(0.06) - lp(noise(0.06), 0.3)) * envl(0.06, r=0.015), 0.6)
for g in [DRINK, 6.1]: add(g, sweep(420, 140, 0.16) * envl(0.16, r=0.08), 0.6)
# D: Power-up, Smash, Vorbeizischen
add(6.55, sweep(200, 1400, 0.45) * envl(0.45, r=0.3), 0.3)
beat(POWER, PUNCH, 128, 0.38)
add(HIT, (noise(0.05) - lp(noise(0.05), 0.2)) * envl(0.05, r=0.012), 0.8); pock(HIT, 0.7)
x = tt(0.35); add(HIT + 0.05, lp(noise(0.35), 0.3) * np.sin(np.pi * x / 0.35), 0.5)
add(IMPACT, sweep(1200, 300, 0.4) * envl(0.4, r=0.15), 0.25)
for t0 in np.arange(IMPACT + 0.2, 8.9, 0.18): add(t0, np.sin(2 * np.pi * 1600 * tt(0.08)) * envl(0.08, r=0.03), 0.12)  # Vögelchen
# E: Pointe – trauriges Posaunen-Wah, dann fröhlicher Blip
for i, f in enumerate([392, 370, 349, 330]): add(PUNCH + 0.4 + i * 0.32, np.sign(np.sin(2 * np.pi * f * tt(0.3 if i < 3 else 0.7))) * envl(0.3 if i < 3 else 0.7, r=0.25) * 0.4, 0.3)
blip(10.9, 600, 1000, 0.35); blip(11.1, 800, 1200, 0.3)
beat(10.9, END, 100, 0.22)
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
