#!/usr/bin/env python3
"""lips_line_weights.py (no arguments) -- how far each of the join's rest weights by itself moves the places of the lips' line, by the head
files alone. Rows, sets and meanings: lips_line_weights.notes.txt (pushed before this run). Run from the clone under ulimit -v 3000000.
Reads; writes no file; draws nothing."""
import sys, io, contextlib, numpy as np
from PIL import Image
J = "/tmp/vh/joinrest"; W709 = np.array([0.2126, 0.7152, 0.0722]); X0, YLO, YHI = 624, 363, 369; MID = list(range(X0 + 13, X0 + 24))
SRC = open("/tmp/vh/seam/shade_sum.py").read(); PRE = SRC[SRC.index("import sys, io, json"):SRC.index("for nm, SET in ((")]
FR = {"mouthFrownLeft": 0.25, "mouthFrownRight": 0.3}; PR = {"mouthPressLeft": 0.3, "mouthPressRight": 0.3}; BI = {"vince_toothpickBite": 0.5}
ROWS = [("frown alone", FR), ("press alone", PR), ("bite alone", BI), ("all (= C)", {**FR, **PR, **BI}), ("frown + bite (= P00)", {**FR, **BI}), ("frown + press (= B00)", {**FR, **PR})]
def raster(tier, pw):
    ns = {}; old = sys.argv; sys.argv = ["x", "public/assets/men/vince-head.%s.glb" % tier, pw, "t", "540,200,760,440", "cam=0,1.25,0.898,-0.859,1.23,0,70"]
    with contextlib.redirect_stdout(io.StringIO()): exec(PRE, ns)
    sys.argv = old; return ns
def three(v): return "%+.2f, %+.2f, %+.2f" % (v.min(), np.median(v), v.max())
for tier in ("film", "rough"):
    still = J + "/L_C_%s/vince_%s_seat_rest.png" % (tier, tier); pw = J + "/L_C_%s/restb.%s.json" % (tier, tier)
    A = np.asarray(Image.open(still).convert("RGB")).astype(float); L = (A * W709).sum(2); ys = list(range(YLO, YHI + 1)); row = ys[int(np.argmin([L[y, MID].mean() for y in ys]))]
    ns = raster(tier, pw); S = ns["S"]; T0 = ns["T0"]; X = ns["X"]; Y = ns["Y"]; cls = ns["cls"]; M = ns["M"]; g = ns["g"]; names = g["head"]["names"]; P0 = M.posed(g, {}) * 1000.0
    place = []
    for x in MID:
        c = list(range(row - 2, row + 3)); y1 = c[int(np.argmin([L[y, x] for y in c]))]; r0 = y1 * S - ns["y0b"]; c0 = x * S - ns["x0b"]; tid = ns["tid"][r0:r0 + S, c0:c0 + S]
        ok = (tid >= 0) & (tid < len(T0)); iy, ix = np.nonzero(ok); tr = T0[tid[iy, ix]]; qx = ix + c0 + 0.5; qy = iy + r0 + 0.5
        xa, ya, xb, yb, xc, yc = X[tr[:, 0]], Y[tr[:, 0]], X[tr[:, 1]], Y[tr[:, 1]], X[tr[:, 2]], Y[tr[:, 2]]
        d = (yb - yc) * (xa - xc) + (xc - xb) * (ya - yc); d = np.where(abs(d) < 1e-9, 1e-9, d)
        b0 = ((yb - yc) * (qx - xc) + (xc - xb) * (qy - yc)) / d; b1 = ((yc - ya) * (qx - xc) + (xa - xc) * (qy - yc)) / d; B = np.stack([b0, b1, 1 - b0 - b1], 1)
        place.extend(int(v) for v in tr[np.arange(len(tr)), np.argmax(B, 1)])
    near = np.abs(P0[:, 0]) < 12.0
    SETS = [("U", np.array(sorted(set(place)))), ("UL", np.where((cls == 1) & near)[0]), ("LL", np.where(np.isin(cls, [2, 3]) & near)[0]), ("SH", np.where((cls == 0) & near)[0])]
    print("== %s | head file public/assets/men/vince-head.%s.glb | shape names holding Frown, Press or Bite: %s | each of the five in the file: %s" % (tier, tier, [n for n in names if any(k in n for k in ("Frown", "Press", "Bite"))], {k: (k in names) for k in {**FR, **PR, **BI}}))
    print("   places: " + "; ".join("%s %d" % (n, len(s)) for n, s in SETS) + " | at rest: gap (middle height of UL - middle height of LL) %+.2f mm | U over LL (least height of U - middle height of LL) %+.2f mm" % (
        np.median(P0[SETS[1][1], 1]) - np.median(P0[SETS[2][1], 1]), P0[SETS[0][1], 1].min() - np.median(P0[SETS[2][1], 1])))
    for nm, w in ROWS:
        P = M.posed(g, w) * 1000.0; D = P - P0
        print("   %-22s | " % nm + " | ".join("%s dy %s, dz %+.2f" % (n, three(D[s, 1]), np.median(D[s, 2])) for n, s in SETS) + " | gap %+.2f mm | U over LL %+.2f mm" % (
            np.median(P[SETS[1][1], 1]) - np.median(P[SETS[2][1], 1]), P[SETS[0][1], 1].min() - np.median(P[SETS[2][1], 1])))
    del ns
