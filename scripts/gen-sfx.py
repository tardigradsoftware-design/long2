#!/usr/bin/env python3
"""Prosedürel ses efektleri (numpy/scipy). 48 kHz mono 16-bit wav -> assets/sfx/. İnternetten ses indirilmez; telif sorunu yok."""
import os, sys
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "sfx")
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)
t = lambda d: np.linspace(0, d, int(SR * d), endpoint=False)

def env(n, a=0.005, r=0.1, curve=3.0):
    e = np.ones(n); na = max(1, int(SR * a)); nr = max(1, int(SR * r))
    e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr) ** curve
    return e

def bp(x, lo, hi, order=4):
    b, a = signal.butter(order, [lo / (SR / 2), hi / (SR / 2)], btype="band"); return signal.lfilter(b, a, x)
def lp(x, f): b, a = signal.butter(4, f / (SR / 2)); return signal.lfilter(b, a, x)
def hp(x, f): b, a = signal.butter(4, f / (SR / 2), btype="high"); return signal.lfilter(b, a, x)
def norm(x, peak=0.8): return x / (np.max(np.abs(x)) + 1e-9) * peak
def save(name, x): wavfile.write(os.path.join(OUT, name + ".wav"), SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))

def whoosh(d=0.55, up=True):
    n = int(SR * d); x = rng.standard_normal(n)
    sweep = np.linspace(300, 4500, n) if up else np.linspace(4500, 300, n)
    out = np.zeros(n); blocks = 24
    for i in range(blocks):  # zamanla değişen band geçiren
        s, e = i * n // blocks, (i + 1) * n // blocks
        c = sweep[(s + e) // 2]; out[s:e] = bp(x, max(80, c * 0.6), min(c * 1.5, 20000))[s:e]
    return norm(out * np.sin(np.linspace(0, np.pi, n)) ** 1.5, 0.7)
def swish(): return whoosh(0.28, True) * 0.8
def click():
    n = int(SR * 0.06); x = hp(rng.standard_normal(n), 2500) * env(n, 0.0005, 0.05, 4)
    x += np.sin(2 * np.pi * 1800 * t(0.06)) * env(n, 0.0005, 0.03, 4) * 0.5; return norm(x, 0.6)
def pop():
    d = 0.14; n = int(SR * d); f = np.linspace(700, 180, n); ph = 2 * np.pi * np.cumsum(f) / SR
    return norm(np.sin(ph) * env(n, 0.002, 0.12, 2.5), 0.75)
def tick():
    n = int(SR * 0.03); return norm(bp(rng.standard_normal(n), 3000, 7000) * env(n, 0.0003, 0.025, 3), 0.5)
def thud():
    d = 0.5; n = int(SR * d); f = np.linspace(110, 38, n); ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * env(n, 0.002, 0.45, 2.2); x += lp(rng.standard_normal(n), 400) * env(n, 0.001, 0.08, 3) * 0.5; return norm(x, 0.9)
def chime():
    d = 1.1; x = np.zeros(int(SR * d))
    for k, (f, g) in enumerate([(880, 1), (1318.5, 0.7), (1760, 0.5), (2637, 0.25)]):
        s = int(SR * 0.07 * (k % 2)); tt = t(d - 0.07 * (k % 2)); x[s:] += np.sin(2 * np.pi * f * tt) * g * np.exp(-tt * 3.2)
    return norm(x, 0.55)
def blip():
    d = 0.2; n = int(SR * d); x = np.sign(np.sin(2 * np.pi * 520 * t(d))) * 0.4 + np.sin(2 * np.pi * 260 * t(d)) * 0.4
    return norm(lp(x, 3000) * env(n, 0.002, 0.12, 2), 0.55)
def flip():
    d = 0.22; n = int(SR * d); x = bp(rng.standard_normal(n), 1200, 6500) * (np.sin(np.linspace(0, np.pi, n)) ** 2)
    x[: int(SR * 0.012)] += hp(rng.standard_normal(int(SR * 0.012)), 3000) * 0.8; return norm(x, 0.55)

SFX = dict(whoosh=whoosh, swish=swish, click=click, pop=pop, tick=tick, thud=thud, chime=chime, blip=blip, flip=flip)
if __name__ == "__main__":
    for k, fn in SFX.items(): save(k, fn())
    print(f"sfx: {len(SFX)} dosya -> assets/sfx")
