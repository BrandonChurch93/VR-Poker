#!/usr/bin/env python3
# B7550 4: ONE tool, two uses, no start of its own, no draw, no approved px. Sets from kept still A as b7536.driver.py.
# (1) RECKONING (no S= given): base = kept still T (man-top-donnie at 0), carried back through the tone rule; the moved
#     fill's part at 0.8 added before tone in the px's own colour, a*0.8, with a two ways: "old" (B7536's record: PATCH
#     0.3505, CHEEK 0.1806) and "refit" (PATCH: B7536 X's drawn level; CHEEK: so that A plus a*0.8 clips B7536 X's
#     drawn 996). Run X = T + fill; run Y = T + half of (A - T) + fill. A's clipped px have lost their level, so
#     (A - T) is a floor on them and Y's clipped count is a floor.
# (2) READ (S=name:path,name:path): per set, px clipped in any, in red, in green, in blue; means; red over green.
# usage: python3 b7550.driver.py <fit.npz> <out.json> A=<still> T=<still> [S=name:path,...]
import json, sys, time
import numpy as np
from PIL import Image
t0 = time.time(); fnpz, fout = sys.argv[1:3]; arg = dict(a.split("=", 1) for a in sys.argv[3:])
rd = lambda p: np.asarray(Image.open(p).convert("RGB")).astype(np.float64)
lin = lambda s: np.where(s / 255.0 <= 0.04045, s / 255.0 / 12.92, ((s / 255.0 + 0.055) / 1.055) ** 2.4)
deep = lambda a: ((a[..., 0] - a[..., 1]) >= 60) & (a[..., 1] < 100.0)
A = rd(arg["A"]); z = np.load(fnpz); C0, C1, Y0, Y1 = [int(v) for v in z["box"]]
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
backl = lambda l: irrt(np.clip(l / GAIN, 0, 1) @ np.linalg.inv(Mout).T) @ np.linalg.inv(Min).T * 0.6
fwd = lambda pre: np.clip(np.clip(rrt(np.clip(pre, 0, None) / 0.6 @ Min.T) @ Mout.T, 0, 1) * GAIN, 0, 1)
Hl = lambda l: round(float(l.mean(0)[0] / l.mean(0)[1]), 4)
def tell(k, l, cl):
    n = int((~cl).sum())
    return {"clipped": int(cl.sum()), "H all": Hl(l), "H unclipped": Hl(l[~cl]) if n >= 100 else None, "level before tone": round(float(backl(l).mean(0) @ W), 4), "H all times P3's": round(Hl(l) / P3[k], 4)}
rep = {"what": "B7550 4: reckoning from T and A, or the read of stills", "px": {k: int(m.sum()) for k, m in sets.items()}}
if "S" not in arg:
    T = rd(arg["T"]); preA = {k: backl(lin(A[m])) for k, m in sets.items()}; preT = {k: backl(lin(T[m])) for k, m in sets.items()}
    uA = {k: preA[k] / (preA[k] @ W)[:, None] for k in sets}; uT = {k: preT[k] / (preT[k] @ W)[:, None] for k in sets}
    lo, hi = 0.001, 5.0
    for _ in range(60):
        c = (lo + hi) / 2; n = int((fwd(preA["CHEEK"] + c * 0.8 * uA["CHEEK"]) >= 0.9913).any(1).sum()); lo, hi = (c, hi) if n < 996 else (lo, c)
    aa = {"old": {"PATCH": 0.3505, "CHEEK": 0.1806}, "refit": {"PATCH": round((0.4113 - 0.1353) / 0.8, 4), "CHEEK": round(hi, 4)}}
    rep["a"] = aa; rep["RECKONED"] = {}
    def go(k, pre):
        out = fwd(pre); return tell(k, out, (out >= 0.9913).any(1))
    for w, a in aa.items():
        rep["RECKONED"][w] = {
            "check: T again (fill 0, top 0)": {k: go(k, preT[k]) for k in sets},
            "check: B7536's X again (A plus fill 0.8)": {k: go(k, preA[k] + a[k] * 0.8 * uA[k]) for k in sets},
            "X: top 0, fill 0.8": {k: go(k, preT[k] + a[k] * 0.8 * uT[k]) for k in sets},
            "Y: top 0.5, fill 0.8": {k: go(k, preT[k] + 0.5 * (preA[k] - preT[k]) + a[k] * 0.8 * uT[k]) for k in sets},
        }
    for w, v in rep["RECKONED"].items():
        for r, o in v.items(): print(w, "|", r, "|", {k: list(x.values()) for k, x in o.items()})
    print("a", aa, "| lists: clipped, H all, H unclipped, level, times P3's")
else:
    rep["READ"] = {}
    for it in arg["S"].split(","):
        nm, p = it.split(":", 1); P = rd(p); o = {}
        for k, m in sets.items():
            px = P[m]; cl = (px >= 254).any(1); t = tell(k, lin(px), cl)
            t.update({"clipped in red": int((px[:, 0] >= 254).sum()), "in green": int((px[:, 1] >= 254).sum()), "in blue": int((px[:, 2] >= 254).sum()), "means": [round(float(v), 1) for v in px.mean(0)]}); o[k] = t
        a, b = o["PATCH"]["H unclipped"], o["CHEEK"]["H unclipped"]
        o["PATCH over CHEEK, all"] = round(o["PATCH"]["H all"] / o["CHEEK"]["H all"], 4); o["PATCH over CHEEK, clipped left out"] = round(a / b, 4) if a and b else None
        rep["READ"][nm] = o; print(nm, "|", {k: (list(x.values()) if isinstance(x, dict) else x) for k, x in o.items()})
    print("lists: clipped, H all, H unclipped, level, times P3's, clipped in red, in green, in blue, means")
rep["seconds"] = round(time.time() - t0, 1); json.dump(rep, open(fout, "w"), indent=1); print("px", rep["px"], "seconds", rep["seconds"])
