#!/usr/bin/env python3
"""Original soundtrack for the Ottoman technology video (158 s), pure numpy.

Hicaz-like scale on D, ney + pluck (Karplus-Strong) + def + pad + bass.
Run:  python3 tools/make_music.py   ->  public/muzik.wav
"""
import os, wave
import numpy as np

SR = 44100
DUR = 158.0
N = int(SR * DUR)
BPM = 90.0                 # 16 s = exactly 24 beats = 6 bars of 4/4
BEAT = 60.0 / BPM
EIGHTH = BEAT / 2
ERA0, ERA_LEN, NERA = 6.0, 16.0, 9
HICAZ = [0, 1, 4, 5, 7, 8, 10]          # D Eb F# G A Bb C
rng = np.random.default_rng(1299)


def deg_semi(d):
    """scale degree index (may exceed 6 / be negative) -> semitones above D."""
    return HICAZ[d % 7] + 12 * (d // 7)


def freq(semi, base=146.83):            # base = D3
    return base * 2.0 ** (semi / 12.0)


# ---------------------------------------------------------------- helpers
def fft_filter(x, lo=None, hi=None):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    m = np.ones_like(f)
    if lo:
        m *= 1 / (1 + (lo / np.maximum(f, 1e-9)) ** 4)
    if hi:
        m *= 1 / (1 + (f / hi) ** 4)
    return np.fft.irfft(X * m, len(x))


def env_adsr(n, a, d, s, r):
    t = np.arange(n) / SR
    e = np.minimum(t / max(a, 1e-4), 1.0)
    e = e * (s + (1 - s) * np.exp(-t / max(d, 1e-4)))
    rel = np.clip((n / SR - t) / max(r, 1e-4), 0, 1)
    return e * rel


class Bus:
    def __init__(self):
        self.L = np.zeros(N + SR * 6)
        self.R = np.zeros(N + SR * 6)

    def add(self, t, sig, pan=0.0, gain=1.0):
        i = int(t * SR)
        if i >= N or i < 0:
            return
        sig = sig[: len(self.L) - i]
        a = (pan + 1) * np.pi / 4
        self.L[i:i + len(sig)] += sig * np.cos(a) * gain
        self.R[i:i + len(sig)] += sig * np.sin(a) * gain


dry = Bus()      # direct
wet = Bus()      # sent to reverb
echo = Bus()     # sent to echo


# ---------------------------------------------------------------- instruments
def ney(f0, dur, vel=1.0, glide_from=None):
    n = int(SR * (dur + 0.25))
    t = np.arange(n) / SR
    vib_depth = np.minimum(t / 0.6, 1) * 0.006
    f = f0 * (1 + vib_depth * np.sin(2 * np.pi * 5.0 * t + rng.uniform(0, 6)))
    if glide_from:
        f = f * (glide_from / f0) ** np.exp(-t / 0.05)
    ph = 2 * np.pi * np.cumsum(f) / SR
    tone = np.sin(ph) + 0.28 * np.sin(2 * ph) + 0.10 * np.sin(3 * ph) + 0.04 * np.sin(4 * ph)
    breath = fft_filter(rng.standard_normal(n), lo=0.8 * f0, hi=3.5 * f0 + 1500)
    breath /= np.std(breath) + 1e-9
    amp = 1 + 0.12 * np.sin(2 * np.pi * 4.6 * t)
    s = (tone * 0.55 + breath * 0.10 * (1 + 0.5 * np.exp(-t / 0.15))) * amp
    return s * env_adsr(n, 0.07, 0.8, 0.85, 0.22) * 0.5 * vel


def pluck(f0, dur=2.0, vel=1.0, bright=0.5):
    """Karplus-Strong, vectorised one delay-line period at a time."""
    n = int(SR * dur)
    p = SR / f0
    P = int(p)
    frac = p - P
    out = np.zeros(n + 2 * P)
    seed = rng.uniform(-1, 1, P)
    seed = np.convolve(seed, [0.25, 0.5, 0.25], mode="same") if bright < 0.4 else seed
    out[:P] = seed - seed.mean()
    decay = 0.996 - 0.0015 * (f0 / 400)
    k = 0
    while k + P < n:
        prev = out[k:k + P]
        prev1 = np.concatenate(([out[k - 1] if k else 0.0], prev[:-1]))
        a = bright
        out[k + P:k + 2 * P] = decay * (a * prev + (1 - a) * prev1) * (1 - frac) + \
            decay * (a * prev1 + (1 - a) * np.roll(prev1, 1)) * frac
        k += P
    s = out[:n]
    s = s * np.minimum(np.arange(n) / 40.0, 1) * np.exp(-np.arange(n) / (SR * dur * 0.6))
    return s * 0.9 * vel


def thump(vel=1.0):
    n = int(SR * 0.35)
    t = np.arange(n) / SR
    f = 55 + 70 * np.exp(-t / 0.03)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.11)
    s += 0.2 * fft_filter(rng.standard_normal(n), hi=400) * np.exp(-t / 0.02)
    return s * vel * 0.9


def slap(vel=1.0):
    n = int(SR * 0.18)
    t = np.arange(n) / SR
    nz = fft_filter(rng.standard_normal(n), lo=1500, hi=7000)
    s = nz * np.exp(-t / 0.035) * 0.5 + np.sin(2 * np.pi * 330 * t) * np.exp(-t / 0.04) * 0.4
    return s * vel * 0.6


def tick(vel=1.0):
    n = int(SR * 0.06)
    t = np.arange(n) / SR
    return fft_filter(rng.standard_normal(n), lo=6000) * np.exp(-t / 0.012) * 0.25 * vel


def crash(dur=3.2):
    n = int(SR * dur)
    t = np.arange(n) / SR
    nz = fft_filter(rng.standard_normal(n), lo=2500, hi=11000)
    nz /= np.std(nz)
    e = np.minimum(t / 0.015, 1) * (0.6 * np.exp(-t / 0.35) + 0.4 * np.exp(-t / 1.1))
    gong = (np.sin(2 * np.pi * 73.4 * t) + 0.5 * np.sin(2 * np.pi * 146.8 * t * 1.003)
            + 0.3 * np.sin(2 * np.pi * 220.5 * t)) * np.minimum(t / 0.01, 1) * np.exp(-t / 1.2)
    return nz * e * 0.45 + gong * 0.30


def pad(semis, dur, vel=1.0):
    n = int(SR * dur)
    t = np.arange(n) / SR
    s = np.zeros(n)
    for sm in semis:
        f = freq(sm, 146.83)
        for det in (-0.004, 0.0, 0.004):
            s += np.sin(2 * np.pi * f * (1 + det) * t + rng.uniform(0, 6))
            s += 0.3 * np.sin(4 * np.pi * f * (1 + det) * t + rng.uniform(0, 6))
    s = fft_filter(s, hi=1800)
    return s / (len(semis) * 3) * env_adsr(n, 2.0, 99, 1.0, 2.5) * vel * 0.8


def bass(f0, dur, vel=1.0):
    n = int(SR * dur)
    t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f0 * t) + 0.25 * np.sin(4 * np.pi * f0 * t) + 0.08 * np.sin(6 * np.pi * f0 * t)
    return s * env_adsr(n, 0.01, 0.5, 0.6, 0.1) * 0.6 * vel


# ---------------------------------------------------------------- arrangement
def era_start(k):
    return ERA0 + ERA_LEN * k


def drone(t0, t1, level):
    n = int(SR * (t1 - t0))
    t = np.arange(n) / SR
    s = (np.sin(2 * np.pi * 73.42 * t) + 0.3 * np.sin(2 * np.pi * 146.84 * t)
         + 0.45 * np.sin(2 * np.pi * 110.0 * t + 1) + 0.12 * np.sin(2 * np.pi * 220.0 * t))
    s *= 1 + 0.08 * np.sin(2 * np.pi * 0.17 * t)
    s *= np.minimum(t / 2.0, 1) * np.clip((t1 - t0 - t) / 1.5, 0, 1)
    dry.add(t0, s, 0.0, level)
    wet.add(t0, s, 0.0, level * 0.3)


def ney_phrase(t0, length, deg_start, density, vel=1.0):
    """random-walk phrase in hicaz, ends on a stable degree (D/G/A)."""
    t, d = t0, deg_start
    end = t0 + length
    while t < end - 0.8:
        dur = float(rng.choice([1.0, 1.5, 2.0, 3.0] if density < 2 else [0.5, 1.0, 1.0, 1.5]) * BEAT)
        step = int(rng.choice([-2, -1, -1, 0, 1, 1, 2]))
        d = int(np.clip(d + step, 0, 11))
        dur = min(dur, end - t - 0.3)
        f = freq(deg_semi(d) + 12)               # D4 and up
        p = 0.4 * np.sin(d)                      # slight pan wander
        s = ney(f, dur, vel, glide_from=f * 0.97 if rng.random() < 0.4 else None)
        dry.add(t, s, 0.25 + 0.2 * p, 0.8)
        wet.add(t, s, 0.0, 0.5)
        echo.add(t, s, 0.0, 0.35)
        t += dur + float(rng.choice([0.0, 0.25, 0.5]) * BEAT)
    return d


def plucks(t0, t1, density, bright, vel):
    """arpeggio-ish plucks on eighth-note grid."""
    t, d = t0, 0
    i = 0
    while t < t1 - 0.3:
        if rng.random() < density:
            d = int(np.clip(d + int(rng.choice([-2, -1, 1, 2, 3])), 0, 9))
            if i % 8 == 0:
                d = int(rng.choice([0, 4]))      # land on D / A
            s = pluck(freq(deg_semi(d) + 12), 1.8, vel * float(rng.uniform(0.7, 1)), bright)
            pan = -0.6 + 1.2 * ((d % 5) / 4)
            dry.add(t, s, pan, 0.55)
            wet.add(t, s, 0.0, 0.5)
            echo.add(t, s, 0.0, 0.25)
        t += EIGHTH
        i += 1


def def_pattern(t0, t1, level, ticks=False):
    # sofyan-like feeling inside 4/4, 8 eighths: D t . t D . t .
    pat = ["D", "t", None, "t", "D", None, "t", "t"]
    t, i = t0, 0
    while t < t1 - 0.05:
        c = pat[i % 8]
        if c == "D":
            dry.add(t, thump(), -0.1, level)
        elif c == "t":
            dry.add(t, slap(0.8 + 0.2 * (i % 3 == 0)), 0.2, level)
            wet.add(t, slap(), 0.0, level * 0.4)
        if ticks and i % 2 == 1:
            dry.add(t, tick(), 0.5, level)
        t += EIGHTH
        i += 1


def pad_bass(t0, t1, k):
    chords = [[0, 7], [5, 12], [7, 14], [0, 8]]     # D-A, G-D, A-E.., D-Bb colours
    bass_notes = [0, 5, 7, 0]
    bar = 4 * BEAT
    t, i = t0, 0
    while t < t1 - 0.1:
        c = chords[i % 4]
        d = min(bar * 1.5, t1 - t + 0.5)
        p = pad([x - 12 + 12 for x in c], d, 0.9 + 0.03 * k)
        dry.add(t, p, 0.0, 0.5)
        wet.add(t, p, 0.0, 0.5)
        bn = freq(bass_notes[i % 4], 73.42)
        for beat_i, off in enumerate([0, 1.5, 2, 3]):
            dry.add(t + off * BEAT, bass(bn, BEAT * 0.9), 0.0, 0.55 if beat_i else 0.65)
        t += bar
        i += 1


# ---- intro
drone(0.0, ERA0 + 1.0, 0.5)
ney_phrase(1.0, 5.0, 4, 1, 0.8)
crash_sig = crash()
# ---- eras
for k in range(NERA):
    t0, t1 = era_start(k), era_start(k) + ERA_LEN
    c = crash_sig * (0.8 + 0.05 * k)
    dry.add(t0, c, 0.0, 0.7)
    wet.add(t0, c, 0.0, 0.5)
    dry.add(t0, thump(1.2), 0.0, 0.8)
    drone(t0 - 0.5 if k else t0, t1 + 0.5, 0.5)
    # ney: two phrases per era (more active later)
    d = ney_phrase(t0 + 0.4, 7.4, int(rng.choice([4, 7, 0])), 1 if k < 4 else 2, 1.0)
    ney_phrase(t0 + 8.2, 7.6, d, 1 if k < 6 else 2, 1.0)
    # plucks
    if k < 3:
        plucks(t0 + 1.0, t1, 0.18 + 0.08 * k, 0.5, 0.55)
    elif k < 6:
        plucks(t0 + 0.5, t1, 0.4 + 0.05 * (k - 3), 0.5, 0.65)
        def_pattern(t0 + 2 * BEAT if k == 3 else t0 + 0.0, t1, 0.8)
    else:
        plucks(t0 + 0.3, t1, 0.55, 0.62, 0.7)
        def_pattern(t0, t1, 0.85, ticks=True)
        pad_bass(t0 + 0.0, t1, k - 6)

# ---- closing 150-158
tc = era_start(NERA)               # 150
drone(tc - 0.5, DUR + 1, 0.55)
pad_bass(tc, tc + 4 * BEAT * 2, 3)
dry.add(tc, crash_sig, 0.0, 0.45)
d = ney_phrase(tc + 0.3, 4.0, 4, 1, 0.9)
s = ney(freq(12), 5.0, 1.0)         # final long D4... resolves on D
dry.add(tc + 4.0, s, 0.2, 0.8)
wet.add(tc + 4.0, s, 0.0, 0.6)
for j, sm in enumerate([0, 7, 12, 19]):                # final D arpeggio
    sg = pluck(freq(sm), 4.0, 0.8, 0.5)
    dry.add(tc + 3.0 + 0.4 * j, sg, -0.4 + 0.3 * j, 0.6)
    wet.add(tc + 3.0 + 0.4 * j, sg, 0.0, 0.5)
dry.add(tc + 3.0, thump(1.0), 0.0, 0.7)

# ---------------------------------------------------------------- mix
def reverb_ir(length=2.2, seed=7):
    r = np.random.default_rng(seed)
    n = int(SR * length)
    t = np.arange(n) / SR
    ir = r.standard_normal(n) * np.exp(-t / 0.55)
    ir = fft_filter(ir, hi=5500)
    ir[: int(0.012 * SR)] *= np.linspace(0, 1, int(0.012 * SR))
    return ir / np.sqrt(np.sum(ir ** 2))


def fconv(x, h):
    m = len(x) + len(h)
    nf = 1 << (m - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, nf) * np.fft.rfft(h, nf), nf)[: len(x)]


def echo_fx(x, delay, fb, taps):
    y = np.zeros_like(x)
    for i in range(1, taps + 1):
        d = int(delay * SR * i)
        y[d:] += x[: len(x) - d] * fb ** i
    return fft_filter(y, hi=4000)


mixL = dry.L + 0.35 * fconv(wet.L, reverb_ir(seed=7))
mixR = dry.R + 0.35 * fconv(wet.R, reverb_ir(seed=8))
# ping-pong-ish echo (dotted eighth)
mixL += 0.5 * echo_fx(echo.R, EIGHTH * 1.5, 0.5, 4) + 0.2 * echo_fx(echo.L, EIGHTH * 3, 0.4, 2)
mixR += 0.5 * echo_fx(echo.L, EIGHTH * 1.5, 0.5, 4) + 0.2 * echo_fx(echo.R, EIGHTH * 3, 0.4, 2)

out = np.stack([mixL[:N], mixR[:N]], axis=1)
# gentle master fade-in and the 4 s fade-out
t = np.arange(N) / SR
g = np.minimum(t / 0.5, 1.0)
fo = np.clip((DUR - t) / 4.0, 0, 1)
g *= 0.5 - 0.5 * np.cos(np.pi * fo)
g[-int(0.6 * SR):] *= np.linspace(1, 0, int(0.6 * SR))
out *= g[:, None]
out *= 0.9 / np.max(np.abs(out))

pcm = np.round(out * 32767).astype("<i2")
path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "muzik.wav")
with wave.open(path, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())

print("wrote", os.path.normpath(path), "%.2f s" % (N / SR))
print("RMS per 8 s (full scale):")
for a in range(0, 158, 8):
    seg = out[a * SR:min(a + 8, 158) * SR]
    print("  %3d-%3d s  %.4f" % (a, min(a + 8, 158), np.sqrt(np.mean(seg ** 2))))
