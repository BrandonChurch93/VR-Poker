#!/usr/bin/env python3
# B7522 4: ONE read of what the one start wrote (stills X and Y) beside kept still A, and kept still F (man-fill-donnie
# at 0, B7355) as a control of what his fill does where it stands. No start, no draw, no approved px. PATCH and CHEEK
# are item 296's sets of still A. For each still: red over green as drawn, clipped px, times P3's own, the level as
# drawn (linear, luma weights) and the level before the tone step by the tone rule carried back (a FLOOR where px are
# clipped). Then where each still differs from A over the whole frame: inside the head's fit box, outside it, a grid of
# 8 by 4 cells (240 by 270 px), and the left third, where Sal's head would lie by my sum.
# usage: python3 b7522_read.driver.py <fit.npz> <out.json> A=<still> X=<still> Y=<still> F=<still>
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
back = lambda p: irrt(np.clip(lin(p) / GAIN, 0, 1) @ np.linalg.inv(Mout).T) @ np.linalg.inv(Min).T * 0.6
Hl = lambda l: round(float(l.mean(0)[0] / l.mean(0)[1]), 4)
rep = {"what": "B7522 4: one read of stills X and Y beside kept A and kept F (control)", "setsPx": {k: int(m.sum()) for k, m in sets.items()},
       "P3": P3, "fitBox": [C0, C1, Y0, Y1], "stills": {}, "against A": {}}
for nm, path in named:
    P = rd(path); o = {}
    for k, m in sets.items():
        p = P[m]; pre = back(p)
        o[k] = {"means": [round(float(x), 1) for x in p.mean(0)], "H": Hl(lin(p)), "clippedPx": int((p >= 254).any(1).sum()), "overP3": round(Hl(lin(p)) / P3[k], 4),
                "levelDrawn": round(float(lin(p).mean(0) @ W), 4), "levelBeforeTone": round(float(pre.mean(0) @ W), 4), "HBeforeTone": Hl(pre)}
    o["PATCH_over_CHEEK"] = round(o["PATCH"]["H"] / o["CHEEK"]["H"], 4); rep["stills"][nm] = o
    if nm == named[0][0]: continue
    d = np.abs(P - A).max(2); inb = np.zeros(d.shape, bool); inb[Y0:Y1 + 1, C0:C1 + 1] = True; q = {}
    for nmT, T in (("by 1 level or more", 1), ("by 3 levels or more", 3)):
        ch = d >= T; out = ch & ~inb; ys, xs = np.nonzero(out)
        q[nmT] = {"px in the head's fit box": int((ch & inb).sum()), "px outside it": int(out.sum()),
                  "outside: cols and rows": [int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max())] if len(xs) else None,
                  "left third (cols 0 to 639)": int(ch[:, :640].sum()),
                  "grid 8 by 4, rows top to bottom": [[int(ch[r * 270:(r + 1) * 270, c * 240:(c + 1) * 240].sum()) for c in range(8)] for r in range(4)]}
    q["largest difference, levels"] = float(d.max()); q["largest in the left third"] = float(d[:, :640].max())
    a0 = rep["stills"][named[0][0]]
    for k in sets:
        q[k + " level before tone, times A's (a floor where clipped)"] = round(o[k]["levelBeforeTone"] / a0[k]["levelBeforeTone"], 4)
        q[k + " level laid before tone"] = round(o[k]["levelBeforeTone"] - a0[k]["levelBeforeTone"], 4)
    lp = q["PATCH level laid before tone"]
    q["CHEEK's laid over PATCH's laid (by hand 0.70)"] = round(q["CHEEK level laid before tone"] / lp, 4) if abs(lp) > 1e-6 else None
    rep["against A"][nm] = q
rep["seconds"] = round(time.time() - t0, 1)
json.dump(rep, open(fout, "w"), indent=1)
for nm, o in rep["stills"].items():
    print(nm, "PATCH", o["PATCH"]["H"], o["PATCH"]["overP3"], "clip", o["PATCH"]["clippedPx"], "lvl", o["PATCH"]["levelBeforeTone"], "| CHEEK", o["CHEEK"]["H"], o["CHEEK"]["overP3"], "clip", o["CHEEK"]["clippedPx"], "lvl", o["CHEEK"]["levelBeforeTone"], "| ratio", o["PATCH_over_CHEEK"])
for nm, q in rep["against A"].items():
    print(nm, {k: v for k, v in q.items() if "levels or more" not in k}); t = q["by 3 levels or more"]
    print(nm, "by 3+:", {k: v for k, v in t.items() if "grid" not in k}); [print("   ", r) for r in t["grid 8 by 4, rows top to bottom"]]
print("seconds", rep["seconds"])
