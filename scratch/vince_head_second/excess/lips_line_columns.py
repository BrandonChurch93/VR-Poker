#!/usr/bin/env python3
"""lips_line_columns.py (no arguments) -- the bare rest by column, both tiers: the line's terms beside the classes of the places shown.
What is printed and what it means: lips_line_columns.notes.txt (pushed before this run). Run from the clone under ulimit -v 3000000.
Reads; writes no file; draws nothing."""
import sys, io, contextlib, numpy as np
from PIL import Image
W709 = np.array([0.2126, 0.7152, 0.0722]); X0, YLO, YHI = 624, 363, 369; MID = list(range(X0 + 13, X0 + 24))
SRC = open("/tmp/vh/seam/shade_sum.py").read(); PRE = SRC[SRC.index("import sys, io, json"):SRC.index("for nm, SET in ((")]
F = {"film": ("/tmp/vh/lower4/drawB/vince_film_seat_rest.png", "/tmp/vh/pw/restb.film.json"), "rough": ("/tmp/vh/normals/draw1_rough_placed/vince_rough_seat_rest.png", "/tmp/vh/pw/restb.rough.json")}
def raster(tier, pw):
    ns = {}; old = sys.argv; sys.argv = ["x", "public/assets/men/vince-head.%s.glb" % tier, pw, "t", "540,200,760,440", "cam=0,1.25,0.898,-0.859,1.23,0,70"]
    with contextlib.redirect_stdout(io.StringIO()): exec(PRE, ns)
    sys.argv = old; return ns
def counts(ns, x, y):
    S = ns["S"]; T0 = ns["T0"]; X = ns["X"]; Y = ns["Y"]; r0 = y * S - ns["y0b"]; c0 = x * S - ns["x0b"]; tid = ns["tid"][r0:r0 + S, c0:c0 + S]
    ok = (tid >= 0) & (tid < len(T0)); iy, ix = np.nonzero(ok); tr = T0[tid[iy, ix]]; qx = ix + c0 + 0.5; qy = iy + r0 + 0.5
    xa, ya, xb, yb, xc, yc = X[tr[:, 0]], Y[tr[:, 0]], X[tr[:, 1]], Y[tr[:, 1]], X[tr[:, 2]], Y[tr[:, 2]]
    d = (yb - yc) * (xa - xc) + (xc - xb) * (ya - yc); d = np.where(abs(d) < 1e-9, 1e-9, d)
    b0 = ((yb - yc) * (qx - xc) + (xc - xb) * (qy - yc)) / d; b1 = ((yc - ya) * (qx - xc) + (xa - xc) * (qy - yc)) / d; B = np.stack([b0, b1, 1 - b0 - b1], 1)
    k = np.bincount(ns["cls"][tr[np.arange(len(tr)), np.argmax(B, 1)]], minlength=6)[:6]; return np.concatenate([k, [S * S - int(ok.sum())]])
print("tier | x | y1 | ln | lp | share | WINDOW of 320 cells: c0 shaded, c1 line's own, c2 lower middle, c3 both, c4 behind none, c5 before the lips, no place | LINE PX of 64 cells: the same seven")
for tier in ("film", "rough"):
    still, pw = F[tier]; assert "references/approved" not in still
    A = np.asarray(Image.open(still).convert("RGB")).astype(float); L = (A * W709).sum(2); ys = list(range(YLO, YHI + 1)); row = ys[int(np.argmin([L[y, MID].mean() for y in ys]))]
    ns = raster(tier, pw); wi = []; wo = []; allsh = []
    for x in MID:
        c = list(range(row - 2, row + 3)); y1 = c[int(np.argmin([L[y, x] for y in c]))]; ln = L[y1, x]; lp = (L[y1 - 2, x] + L[y1 + 2, x]) / 2; sh = 1 - ln / lp
        w = sum(counts(ns, x, y) for y in c); p = counts(ns, x, y1); (wi if w[0] > 0 else wo).append(sh); allsh.append(sh)
        print("%-5s | %d | %d | %.1f | %.1f | %.3f | %s | %s" % (tier, x, y1, ln, lp, sh, ", ".join(str(int(v)) for v in w), ", ".join(str(int(v)) for v in p)))
    print("%-5s | row %d | R1 = middle share of 11 = %.3f against 0.51 | columns with a shaded cell in the window: %d, their middle share %s | columns with none: %d, their middle share %s" % (tier, row, np.median(allsh), len(wi), "%.3f" % np.median(wi) if wi else "none", len(wo), "%.3f" % np.median(wo) if wo else "none"))
    del ns
