#!/usr/bin/env python3
"""lips_line_places.py (no arguments) -- which places of the head file stand on the line's px. What is printed and what it means:
lips_line_places.notes.txt (pushed before this run). Run from the clone under ulimit -v 3000000. Reads; writes no file; draws nothing."""
import sys, io, contextlib, collections, numpy as np
from PIL import Image
J = "/tmp/vh/joinrest"
ST = {"BARE": {"film": ("/tmp/vh/lower4/drawB/vince_film_seat_rest.png", "/tmp/vh/pw/restb.film.json"), "rough": ("/tmp/vh/normals/draw1_rough_placed/vince_rough_seat_rest.png", "/tmp/vh/pw/restb.rough.json")},
      "C": {t: (J + "/L_C_%s/vince_%s_seat_rest.png" % (t, t), J + "/L_C_%s/restb.%s.json" % (t, t)) for t in ("film", "rough")}}
X0, YLO, YHI = 624, 363, 369; MID = list(range(X0 + 13, X0 + 24)); W709 = np.array([0.2126, 0.7152, 0.0722])
SRC = open("/tmp/vh/seam/shade_sum.py").read(); PRE = SRC[SRC.index("import sys, io, json"):SRC.index("for nm, SET in ((")]
def raster(tier, pw):
    ns = {}; old = sys.argv; sys.argv = ["x", "public/assets/men/vince-head.%s.glb" % tier, pw, "t", "540,200,760,440", "cam=0,1.25,0.898,-0.859,1.23,0,70"]
    with contextlib.redirect_stdout(io.StringIO()): exec(PRE, ns)
    sys.argv = old; return ns
def three(v): v = np.array(v, float); return "%.1f, %.1f, %.1f" % (v.min(), np.median(v), v.max()) if len(v) else "-"
for st in ("BARE", "C"):
    for tier in ("film", "rough"):
        still, pw = ST[st][tier]; assert "references/approved" not in still
        A = np.asarray(Image.open(still).convert("RGB")).astype(float); L = (A * W709).sum(2); ys = list(range(YLO, YHI + 1)); row = ys[int(np.argmin([L[y, MID].mean() for y in ys]))]
        ns = raster(tier, pw); S = ns["S"]; T0 = ns["T0"]; X = ns["X"]; Y = ns["Y"]; cls = ns["cls"]; CN = ns["CN"]; P0 = ns["P0"] * 1000.0; Cb = ns["Cb"]
        own = np.isin(cls, [1, 3]) & (np.abs(P0[:, 0]) < 12.0); y_line = float(np.median(P0[own, 1])); dy = P0[:, 1] - y_line
        place = []; tris = set(); n_all = 0
        for x in MID:
            c = list(range(row - 2, row + 3)); y1 = c[int(np.argmin([L[y, x] for y in c]))]; r0 = y1 * S - ns["y0b"]; c0 = x * S - ns["x0b"]; tid = ns["tid"][r0:r0 + S, c0:c0 + S]; n_all += tid.size
            ok = (tid >= 0) & (tid < len(T0)); iy, ix = np.nonzero(ok); tr = T0[tid[iy, ix]]; tris.update(int(v) for v in tid[iy, ix]); qx = ix + c0 + 0.5; qy = iy + r0 + 0.5
            xa, ya, xb, yb, xc, yc = X[tr[:, 0]], Y[tr[:, 0]], X[tr[:, 1]], Y[tr[:, 1]], X[tr[:, 2]], Y[tr[:, 2]]
            d = (yb - yc) * (xa - xc) + (xc - xb) * (ya - yc); d = np.where(abs(d) < 1e-9, 1e-9, d)
            b0 = ((yb - yc) * (qx - xc) + (xc - xb) * (qy - yc)) / d; b1 = ((yc - ya) * (qx - xc) + (xa - xc) * (qy - yc)) / d; B = np.stack([b0, b1, 1 - b0 - b1], 1)
            place.extend(int(v) for v in tr[np.arange(len(tr)), np.argmax(B, 1)])
        place = np.array(place)
        print("== %s %s | the line's row y %d | cells that show the head %d of %d | distinct places %d | distinct triangles %d | the head's 'line's own' places within 12 mm of the middle: %d, their middle rest height %.2f mm" % (st, tier, row, len(place), n_all, len(set(place.tolist())), len(tris), int(own.sum()), y_line))
        for k in range(len(CN)):
            m = cls[place] == k
            if not m.any(): print("   class %d %-48s | cells   0" % (k, CN[k])); continue
            ps = np.array(sorted(set(place[m].tolist())))
            print("   class %d %-48s | cells %3d | distinct places %3d | COLOR_0 mean of three bytes, least, middle, greatest: %s | dy mm, least, middle, greatest: %s" % (k, CN[k], int(m.sum()), len(ps), three(Cb[ps].mean(1)), three(dy[ps])))
        print("   cells whose place stands over the line (dy >= 0): %d | under (dy < 0): %d" % (int((dy[place] >= 0).sum()), int((dy[place] < 0).sum())))
        del ns
