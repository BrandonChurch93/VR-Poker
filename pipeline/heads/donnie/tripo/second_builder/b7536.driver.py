#!/usr/bin/env python3
# B7536 4: ONE tool, two uses, no start of its own, no draw, no approved px.
# (1) RECKONING from kept still A alone (for the forecast, before the start): A's PATCH and CHEEK px carried back through
#     the tone rule, a level a*m added before tone in the px's own colour (the same on every px of a set), carried
#     forward. a of each set is set on run X of B7522 alone: the count clipped at m = 2 (PATCH 1,826, CHEEK 1,266, item
#     305's prints). Printed at each m named: px clipped, red over green of all and of the unclipped, the ratios.
# (2) READ of the stills the start writes (given as X=, Y= with their m as XM=, YM=): the same things as drawn, beside the
#     reckoning, and where the still differs from A beyond the head's box.
# Clipped = any channel 254 or more. No ratio where fewer than 100 px are left in a set.
# usage: python3 b7536.driver.py <fit.npz> <out.json> A=<still> M=0.8,1.2 [X=<still> XM=0.8 Y=<still> YM=1.2]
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
sets = {"PATCH": PATCH, "CHEEK": CHEEK}; P3 = {"PATCH": 1.7922, "CHEEK": 1.8205}; XCLIP = {"PATCH": 1826, "CHEEK": 1266}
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
unA = {k: ~(A[m] >= 254).any(1) for k, m in sets.items()}
def tell(k, l, cl):   # l linear px of the set, cl which are clipped
    n = int((~cl).sum())
    return {"clipped": int(cl.sum()), "clipped of those unclipped in A": int((cl & unA[k]).sum()), "left": n, "H all": Hl(l), "H unclipped": Hl(l[~cl]) if n >= 100 else None,
            "level before tone": round(float(backl(l).mean(0) @ W), 4), "H all times P3's": round(Hl(l) / P3[k], 4)}
def pair(o):
    o["PATCH over CHEEK, all"] = round(o["PATCH"]["H all"] / o["CHEEK"]["H all"], 4); a, b = o["PATCH"]["H unclipped"], o["CHEEK"]["H unclipped"]
    o["PATCH over CHEEK, clipped left out"] = round(a / b, 4) if a and b else None; return o
rep = {"what": "B7536 4: reckoning from A, and the read where stills are given", "px": {k: int(m.sum()) for k, m in sets.items()}, "unclipped in A": {k: int(v.sum()) for k, v in unA.items()}, "RECKONED": {}, "DRAWN": {}}
pre = {k: backl(lin(A[m])) for k, m in sets.items()}; u = {k: pre[k] / (pre[k] @ W)[:, None] for k in sets}; aa = {}
def reck(k, m):
    out = fwd(pre[k] + aa[k] * m * u[k]); return out, (out >= 0.9913).any(1)
for k in sets:
    lo, hi = 0.001, 5.0
    for _ in range(60):
        aa[k] = (lo + hi) / 2; lo, hi = (aa[k], hi) if int(reck(k, 2.0)[1].sum()) < XCLIP[k] else (lo, aa[k])
    aa[k] = hi
rep["RECKONED"]["a, level per unit of m"] = {k: round(v, 4) for k, v in aa.items()}
for m in [0.0, 2.0, 3.5] + [float(x) for x in arg.get("M", "").split(",") if x]:
    rep["RECKONED"]["m %.2f" % m] = pair({k: tell(k, *reck(k, m)) for k in sets})
for nm in ("A", "X", "Y"):
    if nm not in arg: continue
    P = rd(arg[nm]); o = pair({k: tell(k, lin(P[mk]), (P[mk] >= 254).any(1)) for k, mk in sets.items()}); o["m"] = float(arg.get(nm + "M", 0))
    if nm != "A":
        d = np.abs(P - A).max(2); inb = np.zeros(d.shape, bool); inb[Y0:Y1 + 1, C0:C1 + 1] = True; ch = d >= 3; ys, xs = np.nonzero(ch & ~inb)
        o["against A, by 3 levels or more"] = {"px in the head's box": int((ch & inb).sum()), "px outside it": int(len(xs)), "outside: cols and rows": [int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max())] if len(xs) else None,
                                               "left third": int(ch[:, :640].sum()), "largest in the left third": float(d[:, :640].max()), "leftmost col moved by 1 level": int(np.nonzero(d >= 1)[1].min()) if (d >= 1).any() else None}
    rep["DRAWN"][nm] = o
rep["seconds"] = round(time.time() - t0, 1); json.dump(rep, open(fout, "w"), indent=1)
short = lambda o: {k: ([v["clipped"], v["clipped of those unclipped in A"], v["left"], v["H all"], v["H unclipped"], v["level before tone"], v["H all times P3's"]] if isinstance(v, dict) and "clipped" in v else v) for k, v in o.items()}
print("sets", rep["px"], "unclipped in A", rep["unclipped in A"], "| lists: clipped, clipped of A's unclipped, left, H all, H unclipped, level, times P3's")
for k, v in rep["RECKONED"].items(): print("RECKONED", k, short(v) if k.startswith("m ") else v)
for k, v in rep["DRAWN"].items(): print("DRAWN", k, short(v))
print("seconds", rep["seconds"])
