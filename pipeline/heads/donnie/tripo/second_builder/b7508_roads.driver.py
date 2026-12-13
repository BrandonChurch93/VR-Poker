#!/usr/bin/env python3
# B7508 (5): for the roads' paper, from KEPT stills alone (no start, no new draw, no approved px). Part 1, MEASURED: red over
# green as drawn at the PATCH and the CHEEK (sets of item 296, from still A) in every kept still, with clipped px. Part 2, a
# MODEL on still A: each px carried back through the tone step's own rule (src/core/sampler.ts 88 to 106, the look's gain),
# one thing changed, carried forward again. The model knows no light apart: a light's road is a LEVEL factor on a set.
# usage: python3 b7508_roads.driver.py <fit.npz> <out.json> <name=still> ...   (the first still named must be A)
import json, sys, time
import numpy as np
from PIL import Image
t0 = time.time(); fnpz, fout = sys.argv[1:3]; named = [a.split("=", 1) for a in sys.argv[3:]]
rd = lambda p: np.asarray(Image.open(p).convert("RGB")).astype(np.float64)
lin = lambda s: np.where(s / 255.0 <= 0.04045, s / 255.0 / 12.92, ((s / 255.0 + 0.055) / 1.055) ** 2.4)
deep = lambda a: ((a[..., 0] - a[..., 1]) >= 60) & (a[..., 1] < 100.0)
A = rd(named[0][1]); z = np.load(fnpz); C0, C1, Y0, Y1 = [int(v) for v in z["box"]]
def full(name):
    a = np.zeros(A.shape[:2]); a[Y0:Y1 + 1, C0:C1 + 1] = z[name]; return a
smp = full("samples"); skin = smp > 0
box1 = np.zeros(A.shape[:2], bool); box1[520:591, 940:1041] = True; S = skin & box1
LA = lin(A); sm = np.zeros_like(LA)
for dy in range(-2, 3):
    for dx in range(-2, 3): sm += np.roll(np.roll(LA, dy, 0), dx, 1)
h = sm[..., 0] / np.clip(sm[..., 1], 1e-9, None)
PATCH = S & deep(A); rest = S & ~deep(A); q1, q2 = np.quantile(h[rest], [1 / 3, 2 / 3]); CHEEK = rest & (h <= q1)
sets = {"PATCH": PATCH, "CHEEK": CHEEK}; P3 = {"PATCH": 1.7922, "CHEEK": 1.8205}
GAIN = np.array([1.13, 0.93, 0.93]); W = np.array([0.2126, 0.7152, 0.0722])
Min = np.array([[0.59719, 0.35458, 0.04823], [0.07600, 0.90834, 0.01566], [0.02840, 0.13383, 0.83777]])
Mout = np.array([[1.60475, -0.53108, -0.07367], [-0.10208, 1.10813, -0.00605], [-0.00327, -0.07276, 1.07602]])
def irrt(y):
    y = np.clip(y, 0, 0.99); a = 1 - 0.983729 * y; b = 0.0245786 - 0.4329510 * y; c = -(0.000090537 + 0.238081 * y)
    return (-b + np.sqrt(b * b - 4 * a * c)) / (2 * a)
rrt = lambda v: (v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.4329510) + 0.238081)
back = lambda p: irrt(np.clip(lin(p) / GAIN, 0, 1) @ np.linalg.inv(Mout).T) @ np.linalg.inv(Min).T * 0.6
def fwd(pre, exposure=1.0, gain=GAIN, curve="aces"):
    c = np.clip(rrt(np.clip(pre, 0, None) * exposure / 0.6 @ Min.T) @ Mout.T, 0, 1) if curve == "aces" else np.clip(pre * exposure, 0, 1)
    return np.clip(c * gain, 0, 1)
Hl = lambda l: round(float(l.mean(0)[0] / l.mean(0)[1]), 4)
rep = {"what": "B7508 (5): kept stills alone; part 1 MEASURED, part 2 a MODEL on still A", "setsPx": {k: int(m.sum()) for k, m in sets.items()}, "P3": P3, "measured": {}, "model": {}}
for nm, path in named:
    P = rd(path); o = {}
    for k, m in sets.items():
        p = P[m]; o[k] = {"means": [round(float(x), 1) for x in p.mean(0)], "H": Hl(lin(p)), "clippedPx": int((p >= 254).any(1).sum()), "overP3": round(Hl(lin(p)) / P3[k], 4)}
    o["PATCH_over_CHEEK"] = round(o["PATCH"]["H"] / o["CHEEK"]["H"], 4); rep["measured"][nm] = o
pre = {k: back(A[m]) for k, m in sets.items()}
rep["beforeTheToneStep_A"] = {k: {"level": round(float(pre[k].mean(0) @ W), 4), "H": Hl(pre[k])} for k in sets}
def road(name, f):
    o = {}
    for k in sets:
        out = f(k, pre[k].copy()); o[k] = {"H": Hl(out), "clippedPx": int((out >= 0.9913).any(1).sum()), "overP3": round(Hl(out) / P3[k], 4), "meanLinear": [round(float(x), 4) for x in out.mean(0)]}
    o["PATCH_over_CHEEK"] = round(o["PATCH"]["H"] / o["CHEEK"]["H"], 4); rep["model"][name] = o
road("A again by the model (must give 3.6954 and 1.9404)", lambda k, x: fwd(x))
road("look: gain 1, 1, 1", lambda k, x: fwd(x, gain=np.ones(3)))
road("look: gain 1.065, 0.965, 0.965 (half)", lambda k, x: fwd(x, gain=np.array([1.065, 0.965, 0.965])))
for e in (1.5, 2.0, 3.0): road("look: exposure %.1f" % e, lambda k, x, e=e: fwd(x, exposure=e))
road("tone step: no curve, the gain kept", lambda k, x: fwd(x, curve="none"))
road("tone step: no curve, gain 1, 1, 1", lambda k, x: fwd(x, curve="none", gain=np.ones(3)))
def lum(k, x):
    L = x @ W; Lo = np.clip(rrt(L / 0.6 * 1.0), 0, 1); return np.clip(x * (Lo / np.clip(L, 1e-9, None))[:, None] * GAIN, 0, 1)
road("tone step: the curve on the luma alone, the gain kept", lum)
sh = {"lamp-bounce": {"PATCH": 0.762, "CHEEK": 0.268}, "fill": {"PATCH": 0.139, "CHEEK": 0.045}, "man-top": {"PATCH": 0.021, "CHEEK": 0.567}, "man-fill": {"PATCH": 0.016, "CHEEK": 0.018}, "felt term": {"PATCH": 0.0613, "CHEEK": 0.0079}}
for lt, ks in (("lamp-bounce", (1.5, 2.0)), ("fill", (2.0, 4.0)), ("man-fill", (4.0, 10.0)), ("felt term", (3.0,)), ("man-top", (0.5,))):
    for kk in ks: road("a light's level: %s times %.1f (level only, its colour not modelled)" % (lt, kk), lambda k, x, lt=lt, kk=kk: fwd(x * (1 + sh[lt][k] * (kk - 1))))
for f in (1.5, 2.0, 3.0, 4.137): road("the PATCH's level alone times %.3f (a light on the patch's place)" % f, lambda k, x, f=f: fwd(x * (f if k == "PATCH" else 1.0)))
for f in (0.9, 0.8, 0.7, 0.6, 0.5): road("the PATCH's red alone times %.1f (the head's picture or a place step)" % f, lambda k, x, f=f: fwd(x * (np.array([f, 1, 1]) if k == "PATCH" else 1.0)))
rep["seconds"] = round(time.time() - t0, 1); open(fout, "w").write(json.dumps(rep, indent=1)); print(json.dumps(rep))
