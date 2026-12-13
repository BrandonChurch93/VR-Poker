# B7577 3: the reckoning BEFORE the one start (zero starts; kept scratch stills alone: A as it stands, T the top at 0, F the
# fill at 0). Seat s scales Donnie's top and fill both (lights.ts 1072): before tone, px(s) = A - (1-s)(A-T) - (1-s)(A-F).
# Where A is clipped its level before tone is only a floor ("floor" rule); the "green" rule sets such a px on the mean
# colour of the set's unclipped px in A, by its green. Both under-count where many px clip (B7555's miss). Lines 6 to 32
# are b7555.driver.py's own lines 11 to 37.
# usage: python3 b7577.driver.py <fit.npz> <out.json> A=<still> T=<still> F=<still>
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
T, F = rd(arg["T"]), rd(arg["F"]); rep = {"what": "B7577 3: reckoning of four seats from A, T, F", "px": {k: int(m.sum()) for k, m in sets.items()}, "by seat": {}}
def bygreen(dirn, g):
    lo = np.zeros(len(g)); hi = np.full(len(g), 20.0)
    for _ in range(50):
        c = (lo + hi) / 2; up = fwd(c[:, None] * dirn)[:, 1] < g; lo = np.where(up, c, lo); hi = np.where(up, hi, c)
    return ((lo + hi) / 2)[:, None] * dirn
pre = {}
for k, m in sets.items():
    a = A[m]; cl = (a >= 254).any(1); direct = backl(lin(a)); u = direct[~cl]; d = u.mean(0) / (u.mean(0) @ W)
    green = np.where(cl[:, None], bygreen(np.tile(d, (len(a), 1)), lin(a)[:, 1]), direct)
    pre[k] = {"floor": direct, "green": green, "T": backl(lin(T[m])), "F": backl(lin(F[m])), "A clipped": int(cl.sum()), "T clipped": int((T[m] >= 254).any(1).sum()), "F clipped": int((F[m] >= 254).any(1).sum())}
    print(k, "clipped in A, T, F:", pre[k]["A clipped"], pre[k]["T clipped"], pre[k]["F clipped"])
for s in (1.0, 0.9, 0.8, 0.7, 0.6, 0.5, 0.4):
    o = {}
    for k in sets:
        for rule in ("floor", "green"):
            a = pre[k][rule]; p = np.clip(a - (1 - s) * (a - pre[k]["T"]) - (1 - s) * (a - pre[k]["F"]), 0, None); out = fwd(p)
            px = np.round(np.where(out <= 0.0031308, out * 12.92, 1.055 * out ** (1 / 2.4) - 0.055) * 255)
            o[k + " " + rule] = {"clipped": int((px >= 254).any(1).sum()), "H all": Hl(out), "times P3's": round(Hl(out) / P3[k], 4), "level": round(float(p.mean(0) @ W), 4)}
    rep["by seat"][str(s)] = o
    print("seat", s, "| cheek clipped floor, green:", o["CHEEK floor"]["clipped"], o["CHEEK green"]["clipped"], "| patch H", o["PATCH floor"]["H all"], "times P3's", o["PATCH floor"]["times P3's"], "clipped", o["PATCH floor"]["clipped"], "| cheek H green", o["CHEEK green"]["H all"])
rep["seconds"] = round(time.time() - t0, 1); json.dump(rep, open(fout, "w"), indent=1); print("px", rep["px"], "seconds", rep["seconds"])
