# Tonspur Clip 18 (Der Schiedsrichter) – synthetisch, lizenzfrei
import numpy as np, wave
SR = 44100; DUR = 16.5
L = np.zeros(int(SR * DUR)); rng = np.random.default_rng(18)
LOOK, GRAB, HOLD, BACK, DRINK, ZEIT, TURN, CHAL, REPLAY, VERD, END = 2.2, 4.0, 4.5, 4.65, 5.1, 6.5, 7.0, 8.4, 9.1, 11.4, 13.5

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
def whistle(t0, notes, g=0.18):  # unschuldiges Pfeifen
    for i, f in enumerate(notes):
        d = 0.2; x = tt(d); vib = 1 + 0.01 * np.sin(2 * np.pi * 6 * x)
        add(t0 + i * 0.22, np.sin(2 * np.pi * np.cumsum(f * vib) / SR) * np.sin(np.pi * x / d), g)

# A: ruhiger Pausen-Beat
beat(0, GRAB, 92, 0.3)
add(0.1, sum(np.sin(2 * np.pi * f * tt(0.5)) for f in [880, 1320]) / 2 * envl(0.5, r=0.15), 0.2)  # Pausen-Gong
# B: Augen huschen
for t0 in [2.4, 2.75, 3.1, 3.45]: add(t0, sweep(1500, 2200, 0.06) * envl(0.06, r=0.02), 0.2)
# C: Gummi-Arm (boing), Schnapp, Rückzug, GLUCK
add(GRAB, sweep(120, 700, 0.5) * (1 + 0.5 * np.sin(2 * np.pi * 14 * tt(0.5))) * envl(0.5, r=0.4), 0.3)
add(HOLD, (noise(0.06) - lp(noise(0.06), 0.3)) * envl(0.06, r=0.015), 0.7)
add(BACK, sweep(700, 120, 0.45) * (1 + 0.5 * np.sin(2 * np.pi * 14 * tt(0.45))) * envl(0.45, r=0.4), 0.3)
for g in [DRINK, 5.5]: add(g, sweep(420, 140, 0.16) * envl(0.16, r=0.08), 0.6)
beat(GRAB, ZEIT, 110, 0.35)
# D: Pfeifen, „ZEIT!“, Entdeckung
whistle(6.15, [1046, 1318])
blip(ZEIT, 500, 380, 0.4)
whistle(6.9, [1175, 1046, 1318, 1175, 988, 1046], 0.14)
add(TURN + 0.3, sweep(1200, 200, 0.35) * envl(0.35, r=0.15), 0.35)   # Plattenkratzer-artiger Abwärtsschwung
blip(7.35, 450, 900, 0.4)
blip(CHAL, 600, 950, 0.45)
add(CHAL, kick(), 0.6)
# E: Videobeweis – Spannung
add(REPLAY, sweep(200, 1800, 0.3) * envl(0.3, r=0.2), 0.25)
b = 60 / 70; t = REPLAY + 0.2
while t < VERD - 0.1: add(t, sweep(90, 40, 0.3) * envl(0.3, r=0.12), 0.7); add(t + 0.18, sweep(80, 40, 0.25) * envl(0.25, r=0.1), 0.45); t += b
add(REPLAY + 0.1, np.sin(2 * np.pi * 220 * tt(2.2)) * envl(2.2, a=0.4) * np.exp(-tt(2.2) / 3), 0.08)
# F: Urteil + Schlürfen
add(VERD, sum(np.sin(2 * np.pi * f * tt(0.9)) for f in [392, 523.25, 659.25]) / 3 * envl(0.9, r=0.35), 0.45)
blip(VERD + 0.15, 420, 300, 0.4)
add(12.5, lp(noise(0.8), 0.12) * np.sin(np.pi * tt(0.8) / 0.8), 0.5)
beat(VERD, END, 96, 0.3)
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
