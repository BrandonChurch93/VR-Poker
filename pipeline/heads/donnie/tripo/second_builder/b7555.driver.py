#!/usr/bin/env python3
# B7555 5: ONE tool, two uses, no start of its own, no draw, no approved px. Sets from kept still A as b7536.driver.py.
# (1) RECKONING (no S= given), from the two stills of B7550's start (moved fill 0.8; X0 = top 0, Y5 = top 0.5): each
#     px carried back through the tone rule; a px clipped in Y5 (red cut) gets its level from its GREEN, which never
#     clips: the scale s on its own colour of X0 whose green, carried forward, is Y5's green. Then the px's level is
#     taken as a straight line in the top's strength t and carried forward: px clipped at each t; the patch's reading.
#     Checks printed: the green rule on Y5's UNCLIPPED cheek px against their own level; the line carried on to t = 1
#     against B7536 X's drawn 996.
# (2) READ (S=name:path,...): per set px clipped (any, red, green, blue), reading, level, means.
# usage: python3 b7555.driver.py <fit.npz> <out.json> A=<still> X0=<still> Y5=<still> | A=<still> S=name:path,...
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
rep = {"what": "B7555 5: reckoning from B7550's two stills, or the read of stills", "px": {k: int(m.sum()) for k, m in sets.items()}}
if "S" not in arg:
    X0, Y5 = rd(arg["X0"]), rd(arg["Y5"]); R = {}
    def bygreen(dirn, g):   # scale s on colour dirn whose green, carried forward, is g
        lo = np.zeros(len(g)); hi = np.full(len(g), 20.0)
        for _ in range(50):
            c = (lo + hi) / 2; up = fwd(c[:, None] * dirn)[:, 1] < g; lo = np.where(up, c, lo); hi = np.where(up, hi, c)
        return ((lo + hi) / 2)[:, None] * dirn
    pre0, pre5 = {}, {}
    for k, m in sets.items():
        pre0[k] = backl(lin(X0[m])); d = pre0[k] / (pre0[k] @ W)[:, None]; l5 = lin(Y5[m]); cl = (Y5[m] >= 254).any(1)
        direct = backl(l5); green = bygreen(d, l5[:, 1]); pre5[k] = np.where(cl[:, None], green, direct)
        if k == "CHEEK":
            e = (green[~cl] @ W) / (direct[~cl] @ W)
            R["check: green rule over own level, Y5's unclipped cheek px: least, middle, most"] = [round(float(v), 4) for v in (e.min(), np.median(e), e.max())]
            R["check: Y5's clipped cheek px"] = int(cl.sum()); R["check: of them the green rule puts over the clip"] = int((fwd(green[cl]) >= 0.9913).any(1).sum())
    def at(k, t):
        out = fwd(pre0[k] + (t / 0.5) * (pre5[k] - pre0[k])); cl = (out >= 0.9913).any(1)
        return {"clipped": int(cl.sum()), "H all": Hl(out), "level": round(float((pre0[k] + (t / 0.5) * (pre5[k] - pre0[k])).mean(0) @ W), 4)}
    R["by t"] = {"%.3f" % t: {k: at(k, t) for k in sets} for t in [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 1.0]}
    for t in np.arange(0.0, 0.5001, 0.005):
        if at("CHEEK", t)["clipped"] > 0: R["first t (steps of 0.005) with a cheek px clipped"] = round(float(t), 3); break
    rep["RECKONED"] = R
    for k, v in R.items():
        if k != "by t": print(k, "=", v)
    for t, o in R["by t"].items(): print("t", t, "| cheek clipped", o["CHEEK"]["clipped"], "H", o["CHEEK"]["H all"], "level", o["CHEEK"]["level"], "| patch clipped", o["PATCH"]["clipped"], "H", o["PATCH"]["H all"])
else:
    rep["READ"] = {}
    for it in arg["S"].split(","):
        nm, p = it.split(":", 1); P = rd(p); o = {}
        for k, m in sets.items():
            px = P[m]; cl = (px >= 254).any(1); l = lin(px); n = int((~cl).sum())
            o[k] = {"clipped": int(cl.sum()), "in red": int((px[:, 0] >= 254).sum()), "in green": int((px[:, 1] >= 254).sum()), "in blue": int((px[:, 2] >= 254).sum()), "H all": Hl(l), "H unclipped": Hl(l[~cl]) if n >= 100 else None,
                    "level before tone": round(float(backl(l).mean(0) @ W), 4), "H all times P3's": round(Hl(l) / P3[k], 4), "means": [round(float(v), 1) for v in px.mean(0)], "most red": float(px[:, 0].max())}
        a, b = o["PATCH"]["H unclipped"], o["CHEEK"]["H unclipped"]
        o["PATCH over CHEEK, all"] = round(o["PATCH"]["H all"] / o["CHEEK"]["H all"], 4); o["PATCH over CHEEK, clipped left out"] = round(a / b, 4) if a and b else None
        rep["READ"][nm] = o; print(nm, "|", {k: (list(x.values()) if isinstance(x, dict) else x) for k, x in o.items()})
    print("lists: clipped, in red, in green, in blue, H all, H unclipped, level, times P3's, means, most red")
rep["seconds"] = round(time.time() - t0, 1); json.dump(rep, open(fout, "w"), indent=1); print("px", rep["px"], "seconds", rep["seconds"])
