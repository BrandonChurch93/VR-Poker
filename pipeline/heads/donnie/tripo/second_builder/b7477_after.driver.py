#!/usr/bin/env python3
# B7477 (4): the reads AFTER the one start. Kept still A, kept still K (the grade off, item 293's), run X (the head's felt
# term at 0), run Y (no light casts a shadow). On the sets of item 296 (PATCH, CHEEK; made from still A as before), per still:
# the drawn means and drawn red over green (px made linear, mean, mean red over mean green); the level and red over green
# BEFORE the tone step (each px carried back through src/core/sampler.ts 88 to 106 with the look's gain: the model's "back");
# each over still A's; the first box's deep red count and how many of A's stay. Changes nothing.
# usage: python3 b7477_after.driver.py <fit.npz> <out.json> <name=still> ...   (the first still named must be A)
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
hx, hy, nz, smp = [full(n) for n in ("x", "y", "nz", "samples")]; skin = smp > 0
box1 = np.zeros(A.shape[:2], bool); box1[520:591, 940:1041] = True; S = skin & box1
like = skin & (hy >= -0.065) & (hy <= -0.020) & (hx >= 0.040) & (hx <= 0.085) & (nz >= 0.2)
LA = lin(A); sm = np.zeros_like(LA)
for dy in range(-2, 3):
    for dx in range(-2, 3): sm += np.roll(np.roll(LA, dy, 0), dx, 1)
h = sm[..., 0] / np.clip(sm[..., 1], 1e-9, None)
PATCH = S & deep(A); rest = S & ~deep(A); q1, q2 = np.quantile(h[rest], [1 / 3, 2 / 3]); CHEEK = rest & (h <= q1)
sets = {"PATCH": PATCH, "CHEEK": CHEEK, "frontCheek897": like}
gain = np.array([1.13, 0.93, 0.93]); W = np.array([0.2126, 0.7152, 0.0722])
Min = np.array([[0.59719, 0.35458, 0.04823], [0.07600, 0.90834, 0.01566], [0.02840, 0.13383, 0.83777]])
Mout = np.array([[1.60475, -0.53108, -0.07367], [-0.10208, 1.10813, -0.00605], [-0.00327, -0.07276, 1.07602]])
def irrt(y):
    y = np.clip(y, 0, 0.99); a = 1 - 0.983729 * y; b = 0.0245786 - 0.4329510 * y; c = -(0.000090537 + 0.238081 * y)
    return (-b + np.sqrt(b * b - 4 * a * c)) / (2 * a)
back = lambda p: irrt(np.clip(lin(p) / gain, 0, 1) @ np.linalg.inv(Mout).T) @ np.linalg.inv(Min).T * 0.6
r1 = lambda a: [round(float(x), 1) for x in a]
rep = {"what": "B7477 (4): reads after the one start; sets of item 296 made from still A", "setsPx": {k: int(m.sum()) for k, m in sets.items()}, "stills": {}}
def reads(P):
    o = {}
    for k, m in sets.items():
        l = lin(P[m]).mean(0); s = back(P[m]).mean(0)
        o[k] = {"drawnMeans": r1(P[m].mean(0)), "drawnH": round(float(l[0] / l[1]), 4), "levelBeforeTone": round(float(s @ W), 4), "HBeforeTone": round(float(s[0] / s[1]), 4), "toneTimes": round(float((l[0] / l[1]) / (s[0] / s[1])), 4)}
    o["PATCH_over_CHEEK"] = {"drawnH": round(o["PATCH"]["drawnH"] / o["CHEEK"]["drawnH"], 4), "levelBeforeTone": round(o["PATCH"]["levelBeforeTone"] / o["CHEEK"]["levelBeforeTone"], 4), "HBeforeTone": round(o["PATCH"]["HBeforeTone"] / o["CHEEK"]["HBeforeTone"], 4)}
    o["firstBoxDeepRed"] = int(deep(P)[box1].sum()); o["ofAsDeepRedStay"] = int((deep(P) & deep(A))[box1].sum()); return o
for n, p in named:
    P = rd(p); rep["stills"][n] = reads(P)
a0 = rep["stills"][named[0][0]]
for n, _ in named[1:]:
    r = rep["stills"][n]
    r["overA"] = {k: {"levelBeforeTone": round(r[k]["levelBeforeTone"] / a0[k]["levelBeforeTone"], 4), "HBeforeTone": round(r[k]["HBeforeTone"] / a0[k]["HBeforeTone"], 4), "drawnH": round(r[k]["drawnH"] / a0[k]["drawnH"], 4)} for k in sets}
rep["seconds"] = round(time.time() - t0, 1); json.dump(rep, open(fout, "w"), indent=1); print(json.dumps(rep))
