#!/usr/bin/env python3
"""lips_line_shaded.py (no arguments) -- on the bare rest and the six ladder steps: how many cells about the line show shaded places, beside R1.
What is printed and what it means: lips_line_shaded.notes.txt (pushed before this run). Run from the clone under ulimit -v 3000000.
Reads; writes no file; draws nothing."""
import sys, io, contextlib, numpy as np
from PIL import Image
J = "/tmp/vh/joinrest"; W709 = np.array([0.2126, 0.7152, 0.0722]); X0, YLO, YHI = 624, 363, 369; MID = list(range(X0 + 13, X0 + 24))
SRC = open("/tmp/vh/seam/shade_sum.py").read(); PRE = SRC[SRC.index("import sys, io, json"):SRC.index("for nm, SET in ((")]
ST = [("BARE", "0", "0", {"film": ("/tmp/vh/lower4/drawB/vince_film_seat_rest.png", "/tmp/vh/pw/restb.film.json"), "rough": ("/tmp/vh/normals/draw1_rough_placed/vince_rough_seat_rest.png", "/tmp/vh/pw/restb.rough.json")})]
for n, pr, bi in (("C", "0.3", "0.5"), ("P20", "0.2", "0.5"), ("P10", "0.1", "0.5"), ("P00", "0", "0.5"), ("B25", "0.3", "0.25"), ("B00", "0.3", "0")):
    ST.append((n, pr, bi, {t: (J + "/L_%s_%s/vince_%s_seat_rest.png" % (n, t, t), J + "/L_%s_%s/restb.%s.json" % (n, t, t)) for t in ("film", "rough")}))
def raster(tier, pw):
    ns = {}; old = sys.argv; sys.argv = ["x", "public/assets/men/vince-head.%s.glb" % tier, pw, "t", "540,200,760,440", "cam=0,1.25,0.898,-0.859,1.23,0,70"]
    with contextlib.redirect_stdout(io.StringIO()): exec(PRE, ns)
    sys.argv = old; return ns
def classes(ns, x, y):
    S = ns["S"]; T0 = ns["T0"]; X = ns["X"]; Y = ns["Y"]; r0 = y * S - ns["y0b"]; c0 = x * S - ns["x0b"]; tid = ns["tid"][r0:r0 + S, c0:c0 + S]
    ok = (tid >= 0) & (tid < len(T0)); iy, ix = np.nonzero(ok); tr = T0[tid[iy, ix]]; qx = ix + c0 + 0.5; qy = iy + r0 + 0.5
    xa, ya, xb, yb, xc, yc = X[tr[:, 0]], Y[tr[:, 0]], X[tr[:, 1]], Y[tr[:, 1]], X[tr[:, 2]], Y[tr[:, 2]]
    d = (yb - yc) * (xa - xc) + (xc - xb) * (ya - yc); d = np.where(abs(d) < 1e-9, 1e-9, d)
    b0 = ((yb - yc) * (qx - xc) + (xc - xb) * (qy - yc)) / d; b1 = ((yc - ya) * (qx - xc) + (xa - xc) * (qy - yc)) / d; B = np.stack([b0, b1, 1 - b0 - b1], 1)
    return ns["cls"][tr[np.arange(len(tr)), np.argmax(B, 1)]]
print("state | tier | press | bite | row y | R1 against 0.51 | ln middle | WINDOW of 3,520 cells: shaded, own paint behind the lips, skin before the lips, columns of 11 with a shaded cell | LINE PX of 704 cells: shaded, skin before the lips")
for n, pr, bi, f in ST:
    for tier in ("film", "rough"):
        still, pw = f[tier]; assert "references/approved" not in still
        A = np.asarray(Image.open(still).convert("RGB")).astype(float); L = (A * W709).sum(2); ys = list(range(YLO, YHI + 1)); row = ys[int(np.argmin([L[y, MID].mean() for y in ys]))]
        ns = raster(tier, pw); sh = []; lns = []; w = np.zeros(6, int); lp_ = np.zeros(6, int); cols = 0
        for x in MID:
            c = list(range(row - 2, row + 3)); y1 = c[int(np.argmin([L[y, x] for y in c]))]; ln = L[y1, x]; lp = (L[y1 - 2, x] + L[y1 + 2, x]) / 2; sh.append(1 - ln / lp); lns.append(ln)
            k = np.concatenate([classes(ns, x, y) for y in c]); w += np.bincount(k, minlength=6)[:6]; cols += int((k == 0).any()); lp_ += np.bincount(classes(ns, x, y1), minlength=6)[:6]
        share = float(np.median(sh))
        print("%-4s | %-5s | %s | %s | %d | %.3f %s | %.1f | %d, %d, %d, %d | %d, %d" % (n, tier, pr, bi, row, share, "MET" if share >= 0.51 else "NOT MET", np.median(lns), w[0], w[1] + w[2] + w[3], w[5], cols, lp_[0], lp_[5]))
        del ns
