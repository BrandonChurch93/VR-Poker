#!/usr/bin/env python3
# B7610 6: a RECKONING before any start (zero starts; kept scratch stills alone: A as it stands, W Donnie's wrap 0.5 at
# lights.ts 890, T his top at 0, F his fill at 0) of the light's builder's ONE line for lights.ts 1511 (read once under
# B7610 5): hw = h, the divisor (1 + hw) * 1.05, where the shipped line has hw = 0.05 and the divisor (1 + hw)^2.
# MODEL, per px, before tone: ONE direct light at angle d (n.l), strength E; the wrap's term f(d) = clamp((d + hw) / div).
#   shipped fA = (d + 0.05) / 1.1025; W's fW = (d + 0.5) / 2.25; his fH = (d + h) / ((1 + h) * 1.05).
#   DA = direct light in A = (A - T) + (A - F), his own top and fill; dW = W - A. r = 1 + dW / DA gives d.
#   r <= 2: px(h) = A + (fH / fA - 1) * (A - T + A - F).   r > 2: px(h) = A + (fH - fA) / (fW - fA) * (W - A).
#   DA under EPS (the light does not reach the px as shipped): E is taken as the set's median E; d from W; then as r > 2.
# NOT in the model: more than one light direction per px; the lamp's and the other men's spots (they take the wrap too);
# uHeadWrapScale under 1 (NOT READ; taken as 1). Clipped px: "floor" and "green" rules as b7577.driver.py; reckoned
# clip counts are NOT bounds (B7603's miss). Lines 13 to 39 are b7577.driver.py's lines 7 to 33.
# usage: python3 b7610.driver.py <fit.npz> <out.json> A=<still> W=<still> T=<still> F=<still> [E=<strength for dark px>]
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
def bygreen(dirn, g):
    lo = np.zeros(len(g)); hi = np.full(len(g), 20.0)
    for _ in range(50):
        c = (lo + hi) / 2; up = fwd(c[:, None] * dirn)[:, 1] < g; lo = np.where(up, c, lo); hi = np.where(up, hi, c)
    return ((lo + hi) / 2)[:, None] * dirn
EPS = 1e-4; HS = (0.05, 0.10, 0.15, 0.20, 0.25, 0.30, 0.50); ST = {n: rd(arg[n]) for n in ("W", "T", "F")}; ST["A"] = A
rep = {"what": "B7610 6: reckoning of the wrap's line at reach h, peak held, from A, W, T, F", "px": {k: int(m.sum()) for k, m in sets.items()}, "by reach": {}, "checks": {}}
pre = {}
for k, m in sets.items():
    pre[k] = {}
    for n, S in ST.items():
        a = S[m]; cl = (a >= 254).any(1); direct = backl(lin(a)); u = direct[~cl]; dn = u.mean(0) / (u.mean(0) @ W)
        pre[k][n] = {"floor": direct, "green": np.where(cl[:, None], bygreen(np.tile(dn, (len(a), 1)), lin(a)[:, 1]), direct), "clipped": int(cl.sum())}
    print(k, "clipped in A, W, T, F:", [pre[k][n]["clipped"] for n in ("A", "W", "T", "F")])
def reckon(k, rule, h, own_div):
    a, w, t, f = (pre[k][n][rule] for n in ("A", "W", "T", "F"))
    Dv = np.clip(a - t, 0, None) + np.clip(a - f, 0, None); DA = Dv @ W; dW = (w - a) @ W; lit = DA > EPS
    r = np.where(lit, 1 + dW / np.where(lit, DA, 1), 99.0); d = np.where(r < 0.7, 1.0, (0.245 - 0.05 * r) / np.clip(r - 0.49, 1e-9, None)); d = np.clip(d, -0.05 + 1e-6, 1.0)
    div = own_div if own_div else (1 + h) * 1.05
    fA = (d + 0.05) / 1.1025; fW = (d + 0.5) / 2.25; fH = np.clip((d + h) / div, 0, 1)
    E = np.median((DA / fA)[lit & (r >= 0.7) & (r <= 2)]) if (lit & (r >= 0.7) & (r <= 2)).any() else np.median((DA / fA)[lit])
    E = float(arg["E"]) if "E" in arg else E  # optional: the strength taken for px the light does not reach as shipped
    dd = np.clip(2.25 * np.clip(dW, 0, None) / E - 0.5, -0.5, -0.05); lam_dark = (2.25 / div) * np.clip(dd + h, 0, None) / (dd + 0.5 + 1e-9)
    near = lit & (r <= 2); far = lit & (r > 2)
    out = np.where(near[:, None], a + (fH / fA - 1)[:, None] * Dv, np.where(far[:, None], a + ((fH - fA) / np.where(far, fW - fA, 1))[:, None] * (w - a), a + lam_dark[:, None] * np.clip(w - a, 0, None)))
    return np.clip(out, 0, None), {"near": int(near.sum()), "far": int(far.sum()), "dark": int((~lit).sum()), "median d of near": round(float(np.median(d[near])), 3) if near.any() else None, "E": round(float(E), 4)}
def row(k, p):
    out = fwd(p); px = np.round(np.where(out <= 0.0031308, out * 12.92, 1.055 * out ** (1 / 2.4) - 0.055) * 255)
    return {"clipped": int((px >= 254).any(1).sum()), "H all": Hl(out), "times P3's": round(Hl(out) / P3[k], 4), "level": round(float(p.mean(0) @ W), 4)}
for k in sets:
    for rule in ("floor", "green"):
        p, info = reckon(k, rule, 0.5, 2.25); rep["checks"][k + " " + rule + ": W reckoned back (drawn W beside it)"] = {"reckoned": row(k, p), "drawn": row(k, pre[k]["W"][rule]), "px": info}
        print("check", k, rule, "W reckoned", rep["checks"][k + " " + rule + ": W reckoned back (drawn W beside it)"]["reckoned"], "| drawn", rep["checks"][k + " " + rule + ": W reckoned back (drawn W beside it)"]["drawn"], "|", info)
for h in HS:
    o = {k + " " + rule: row(k, reckon(k, rule, h, None)[0]) for k in sets for rule in ("floor", "green")}; rep["by reach"][str(h)] = o
    print("reach", h, "| cheek clipped floor, green:", o["CHEEK floor"]["clipped"], o["CHEEK green"]["clipped"], "| cheek level, H (green)", o["CHEEK green"]["level"], o["CHEEK green"]["H all"], o["CHEEK green"]["times P3's"], "| patch level, H, times, clipped", o["PATCH floor"]["level"], o["PATCH floor"]["H all"], o["PATCH floor"]["times P3's"], o["PATCH floor"]["clipped"])
rep["seconds"] = round(time.time() - t0, 1); json.dump(rep, open(fout, "w"), indent=1); print("px", rep["px"], "seconds", rep["seconds"])
