# B7586 5 (iv): the reckoning for the ONE start NAMED (not granted, not run): the lamp-bounce times 2 and 4, as it ships and
# with its sky grey, from kept stills A, N (bounce at 0) and G (grey sky). Before tone, px(k) = S + (k-1)(S - N), S = A or G.
# Zero starts. The PATCH has no clipped px in A, N, G; the CHEEK's clipped px are floors (the count under-counts).
# Lines 5 to 31 are b7555.driver.py's own lines 11 to 37.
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
N, G = rd(arg["N"]), rd(arg["G"]); rep = {"what": "B7586 5 (iv): reckoning of the bounce times k, as shipped and grey", "px": {k: int(m.sum()) for k, m in sets.items()}, "runs": {}}
for nm, S in (("bounce as it ships", A), ("bounce's sky grey", G)):
    for kk in (1, 2, 4):
        o = {}
        for k, m in sets.items():
            s, n = backl(lin(S[m])), backl(lin(N[m])); p = np.clip(s + (kk - 1) * (s - n), 0, None); out = fwd(p)
            px = np.round(np.where(out <= 0.0031308, out * 12.92, 1.055 * out ** (1 / 2.4) - 0.055) * 255)
            o[k] = {"clipped": int((px >= 254).any(1).sum()), "H": Hl(out), "times P3's": round(Hl(out) / P3[k], 4), "level": round(float(p.mean(0) @ W), 4), "H before tone": Hl(p)}
        rep["runs"][nm + ", times " + str(kk)] = o
        print(nm, "times", kk, "| PATCH", list(o["PATCH"].values()), "| CHEEK", list(o["CHEEK"].values()))
print("lists: clipped, H, times P3's, level before tone, H before tone")
rep["seconds"] = round(time.time() - t0, 1); json.dump(rep, open(fout, "w"), indent=1); print("px", rep["px"], "seconds", rep["seconds"])
