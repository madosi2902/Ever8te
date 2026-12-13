# Tonspur Clip 17 (Meiner! Deiner!) – synthetisch, lizenzfrei
import numpy as np, wave
SR = 44100; DUR = 14.9
L = np.zeros(int(SR * DUR)); rng = np.random.default_rng(17)
HIT1, LAND1, DRINK, P, HIT2, CONTACT, WIN, E, END = 0.9, 3.0, 4.15, 5.0, 6.1, 7.3, 7.75, 9.2, 11.9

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
def blip(t0, f0, f1, g=0.35):  # „Sprech“-Blip für Sprechblasen (kein echtes Wort)
    x = tt(0.22); add(t0, np.sign(np.sin(2 * np.pi * np.cumsum(np.linspace(f0, f1, len(x))) / SR)) * envl(0.22, r=0.07) * 0.5, g)

# A: lockerer Beat, Lob
beat(0, LAND1, 112, 0.35)
pock(HIT1, 0.9)
add(HIT1 + 0.05, sweep(900, 300, 1.9) * envl(1.9, r=0.8), 0.06)   # Ball fliegt (pfeifen)
# B: MEINER! MEINER! – DEINER! DEINER!
for t0, f0, f1 in [(1.3, 520, 780), (1.55, 360, 540), (2.25, 780, 520), (2.4, 540, 360)]: blip(t0, f0, f1)
for t0 in [1.6, 1.85]: add(t0, lp(noise(0.3), 0.25) * np.sin(np.pi * tt(0.3) / 0.3), 0.35)    # Schritte/Rutschen
add(LAND1, (np.sin(2 * np.pi * 300 * tt(0.15)) + 0.5 * noise(0.15)) * envl(0.15, r=0.04), 0.9)   # PLOPP
for k, t0 in enumerate([3.35, 3.6]): add(t0, (np.sin(2 * np.pi * 700 * tt(0.08))) * envl(0.08, r=0.03), 0.35 * (0.6 ** k))
add(3.2, sweep(400, 200, 0.6) * envl(0.6, r=0.3), 0.25)   # trauriges „wah“
# C: Shaker + GLUCK
add(3.95, lp(noise(0.2), 0.3) * np.sin(np.pi * tt(0.2) / 0.2), 0.5)
for g in [DRINK, 4.5]: add(g, sweep(420, 140, 0.16) * envl(0.16, r=0.08), 0.6)
# Power-up
add(P, sweep(60, 30, 0.6) * envl(0.6, r=0.2), 0.8)
for i, f in enumerate([784, 988, 1175, 1568]): add(P + 0.05 + i * 0.06, np.sin(2 * np.pi * f * tt(0.4)) * envl(0.4, r=0.15), 0.15)
beat(P, E, 132, 0.45)
# D: nächster Ball, pinkes MEINER!, BITTE., Winner
pock(HIT2, 0.9)
blip(6.3, 600, 950, 0.45); blip(6.6, 420, 380, 0.3)
pock(CONTACT, 1.0)
add(CONTACT + 0.02, sweep(500, 2500, 0.3) * envl(0.3, r=0.1), 0.2)
add(WIN, sum(np.sin(2 * np.pi * f * tt(1.0)) for f in [659.25, 783.99, 987.77]) / 3 * envl(1.0, r=0.4), 0.5)
# E: Pointe – Frage, Antwort, Schlürfen
beat(E, END, 96, 0.3)
blip(9.75, 400, 700, 0.35); blip(10.35, 700, 450, 0.35)
add(10.5, lp(noise(0.7), 0.12) * np.sin(np.pi * tt(0.7) / 0.7), 0.5)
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
