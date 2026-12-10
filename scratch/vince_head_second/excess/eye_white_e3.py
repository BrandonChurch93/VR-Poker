#!/usr/bin/env python3
"""eye_white_e3.py   (run from the clone, PYTHONDONTWRITEBYTECODE=1). A READING after the one draw of B5928 (2): what the px of E3 are (the px
of the copy's rest cells that differ from the held placed rough's and neither hold nor touch a ball cell: 3 at the seat, 21 close).
Written before any of its numbers was read (Dec 10, 2026; the clock as I last read it before this line: 10:33:58 AM MT). No bar is made
or moved by it: E3 stays NOT MET by its number. Printed per view: each E3 px (x, y), its distance to the nearest px holding a ball cell
(the greater of the x and y steps), its greatest channel difference and the signed difference copy less placed, and the kind of surface
its 64 cells show by the rough raster; and for ALL px that differ, the count and the greatest difference by that distance (0 = holds a
ball cell). The raster's pose is the earlier rest read restb.rough.json; the stills are of today's page. Nothing written."""
import sys, io, contextlib, collections, numpy as np
from PIL import Image
SRC = open("/tmp/vh/eyew/eye_white_why.py").read(); W = {}
with contextlib.redirect_stdout(io.StringIO()): exec(SRC[SRC.index("import sys, io, re, json"):SRC.index("RS = {}; PW = {}; LIN = {}")], W)
setup, SEAT, CLOSE, STILL = (W[k] for k in ("setup", "SEAT", "CLOSE", "STILL"))
KN = {1: "skin", 2: "skin", 3: "behind", 4: "behind", 12: "behind", 5: "teeth", 6: "teeth", 7: "gums", 8: "tongue", 9: "lining", 10: "other", 11: "ball", 0: "nothing"}
for view, cam in (("seat", SEAT), ("close", CLOSE)):
    R = setup("rough", cam); S = R["S"]; k = R["kind"]; tid = R["tid"]; HP, WP = R["HP"], R["WP"]; y0b, x0b = R["y0b"], R["x0b"]
    ball = np.zeros((HP, WP), bool); isb = (tid >= 0) & (k[np.clip(tid, 0, None)] == 11); iy, ix = np.nonzero(isb); ball[(iy + y0b) // S, (ix + x0b) // S] = True
    Ar = np.asarray(Image.open(STILL["rough", view]).convert("RGB")).astype(int); Ac = np.asarray(Image.open("/tmp/vh/eyew/draw_copy/vince_rough_%s_rest.png" % view).convert("RGB")).astype(int)
    d = (Ar != Ac).any(2); by, bx = np.nonzero(ball); ys, xs = np.nonzero(d); dist = np.array([int(np.maximum(abs(by - y), abs(bx - x)).min()) for y, x in zip(ys, xs)]); mx = np.abs(Ar - Ac).max(2)[ys, xs]
    print("== %s | px that differ %d | by distance to a ball px: %s" % (view, len(ys), "; ".join("%d: %d px, greatest %d, mean %.1f" % (v, (dist == v).sum(), mx[dist == v].max(), mx[dist == v].mean()) for v in sorted(set(dist)))))
    for y, x, dd in zip(ys, xs, dist):
        if dd < 2: continue
        r0 = y * S - y0b; c0 = x * S - x0b; cell = tid[r0:r0 + S, c0:c0 + S] if 0 <= r0 and 0 <= c0 else np.zeros((0, 0), int)
        kc = collections.Counter(KN.get(int(k[t]), "?") if 0 <= t < len(k) else ("not the head" if t >= 0 else "nothing") for t in cell.ravel())
        print("   x %d y %d | distance %d | copy less placed R G B %s | placed %s | cells %s" % (x, y, dd, list(Ac[y, x] - Ar[y, x]), list(Ar[y, x]), dict(kc)))
    del R
