#!/usr/bin/env python3
# B7532 5 (i) and (ii): ONE read, no start, no draw, no approved px. (i) each still's own clipped px (any channel 254 or
# more) left out of the PATCH and the CHEEK (item 296's sets of A): px left, red over green of those, the ratio; no ratio
# under 100 px. (ii) RECKONED: still A's PATCH px carried back through the tone rule, a level a*m added before tone in the
# px's own colour, carried forward; a set so the count clipped at m = 2 is X's own; checked against Y; a ladder of m.
# usage: python3 b7532_read.driver.py <fit.npz> <out.json> A=<still> X=<still> Y=<still>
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
smp = full("samples"); skin = smp > 0; NX = full("nx")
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
backl = lambda l: irrt(np.clip(l / GAIN, 0, 1) @ np.linalg.inv(Mout).T) @ np.linalg.inv(Min).T * 0.6
fwd = lambda pre: np.clip(np.clip(rrt(np.clip(pre, 0, None) / 0.6 @ Min.T) @ Mout.T, 0, 1) * GAIN, 0, 1)
Hl = lambda l: round(float(l.mean(0)[0] / l.mean(0)[1]), 4)
rep = {"what": "B7532 5 (i) and (ii): one read over A, X, Y", "rule": "clipped = any channel 254 or more; no ratio under 100 px left", "i": {}, "ii RECKONED": {}}
for nm, path in named:
    P = rd(path); o = {}
    for k, m in sets.items():
        p = P[m]; un = ~(p >= 254).any(1); n = int(un.sum())
        o[k] = {"px": int(m.sum()), "left unclipped": n, "H of those": Hl(lin(p[un])) if n >= 100 else None, "times P3's own": round(Hl(lin(p[un])) / P3[k], 4) if n >= 100 else None,
                "the same px in A": Hl(lin(A[m][un])) if n >= 100 else None, "level drawn of those": round(float(lin(p[un]).mean(0) @ W), 4) if n else None,
                "mean nx of those": round(float(NX[m][un].mean()), 3) if n else None, "H of all": Hl(lin(p))}
    ok = o["PATCH"]["H of those"] and o["CHEEK"]["H of those"]
    o["PATCH over CHEEK, clipped left out"] = round(o["PATCH"]["H of those"] / o["CHEEK"]["H of those"], 4) if ok else None
    o["the same px in A, PATCH over CHEEK"] = round(o["PATCH"]["the same px in A"] / o["CHEEK"]["the same px in A"], 4) if ok else None
    rep["i"][nm] = o
N = int(PATCH.sum()); pre = backl(lin(A[PATCH])); L0 = pre @ W; u = pre / L0[:, None]; nx = np.clip(NX[PATCH], 0, 1); wts = {"a the same for every px": np.ones(N), "a weighted by nx": nx / nx.mean()}
again = fwd(pre); rep["ii RECKONED"]["A again (must give 3.6954, 0 clipped)"] = [Hl(again), int((again >= 0.9913).any(1).sum())]
for wn, w in wts.items():
    def at(m, a):
        out = fwd(pre + (a * m * w)[:, None] * u); return int((out >= 0.9913).any(1).sum()), Hl(out), round(float(backl(out).mean(0) @ W), 4)
    lo, hi = 0.01, 5.0
    for _ in range(60):
        mid = (lo + hi) / 2; lo, hi = (mid, hi) if at(2.0, mid)[0] < 1826 else (lo, mid)
    a = hi; o = {"a, level per unit of m": round(a, 4), "at m 2 (X drew 1,826 clipped, 1.6183, level 0.8175)": at(2.0, a), "at m 3.5 (Y drew 1,857, 1.3773, 1.2183)": at(3.5, a),
                 "at m 1 (his fill moved, its own strength)": at(1.0, a)}
    lad = [(round(m, 2),) + at(m, a) for m in np.arange(0.02, 3.52, 0.02)]
    for nmT, T in (("first px clips", 1), ("21 px clip (1 percent)", 21), ("201 px clip", 201), ("1,006 px clip (half)", 1006)):
        o[nmT + ": m, clipped, H, level"] = next((r for r in lad if r[1] >= T), None)
    o["H first at or under P3's 1.7922: m, clipped, H, level"] = next((r for r in lad if r[2] <= 1.7922), None)
    o["last m with 0 clipped: m, clipped, H, level"] = [r for r in lad if r[1] == 0][-1] if lad[0][1] == 0 else None
    o["level times 4.137 (0.5597): m, clipped, H, level"] = next((r for r in lad if (L0.mean() + a * r[0]) >= 0.5597), None)
    o["ladder m 0.2 to 2.0 by 0.2: m, clipped, H, level"] = [r for r in lad if abs(r[0] * 5 - round(r[0] * 5)) < 1e-6 and r[0] <= 2.0]
    rep["ii RECKONED"][wn] = o
PX = rd(dict(named)["X"])[PATCH]; un = ~(PX >= 254).any(1); sl = (backl(lin(PX[un])) @ W - L0[un]) / 2.0
rep["ii RECKONED"]["the px X left unclipped: level laid per unit of m, measured"] = {"px": int(un.sum()), "mean": round(float(sl.mean()), 4), "least": round(float(sl.min()), 4), "most": round(float(sl.max()), 4)}
rep["seconds"] = round(time.time() - t0, 1); json.dump(rep, open(fout, "w"), indent=1)
for nm, o in rep["i"].items(): print(nm, {k: (v if not isinstance(v, dict) else [v["left unclipped"], v["H of those"], v["times P3's own"], v["the same px in A"], v["mean nx of those"]]) for k, v in o.items()})
for k, v in rep["ii RECKONED"].items():
    print(k, v if not isinstance(v, dict) else ""); [print("   ", kk, vv) for kk, vv in (v.items() if isinstance(v, dict) else [])]
print("seconds", rep["seconds"])
