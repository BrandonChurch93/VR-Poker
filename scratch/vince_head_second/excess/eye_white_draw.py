#!/usr/bin/env python3
"""eye_white_draw.py   (run from the clone, PYTHONDONTWRITEBYTECODE=1). Reads E1, E2, E3 of eye_white_draw.bars.txt on the two rest cells of
the one draw from the copy (/tmp/vh/eyew/draw_copy), against the held film and held placed rough rest cells. The px, the raster, q and
the linear means are eye_white_why.py's own (its source is run here up to its own loop, nothing of it changed). No file written."""
import sys, io, contextlib, numpy as np
from PIL import Image
SRC = open("/tmp/vh/eyew/eye_white_why.py").read(); W = {}
with contextlib.redirect_stdout(io.StringIO()): exec(SRC[SRC.index("import sys, io, re, json"):SRC.index("RS = {}; PW = {}; LIN = {}")], W)
setup, pure, cells, lit, luma, f3, f4, SEAT, CLOSE, STILL = (W[k] for k in ("setup", "pure", "cells", "lit", "luma", "f3", "f4", "SEAT", "CLOSE", "STILL"))
COPY = {"seat": "/tmp/vh/eyew/draw_copy/vince_rough_seat_rest.png", "close": "/tmp/vh/eyew/draw_copy/vince_rough_close_rest.png"}; red = []
for view, cam in (("seat", SEAT), ("close", CLOSE)):
    P = {}; ball = None
    for t in ("film", "rough"):
        R = setup(t, cam)
        for name, side in (("eyeball_R", "right"), ("eyeball_L", "left")): P[t, side] = pure(R, name)[1]
        if t == "rough":
            S = R["S"]; ball = np.zeros((R["HP"], R["WP"]), bool); k = R["kind"]; tid = R["tid"]; isb = (tid >= 0) & (k[np.clip(tid, 0, None)] == 11); iy, ix = np.nonzero(isb); ball[(iy + R["y0b"]) // S, (ix + R["x0b"]) // S] = True
        del R
    Af, Ar, Ac = (np.asarray(Image.open(p).convert("RGB")).astype(float) for p in (STILL["film", view], STILL["rough", view], COPY[view]))
    near = ball.copy()
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1): near |= np.roll(np.roll(ball, dy, 0), dx, 1)
    d = (Ar != Ac).any(2); out = d & ~near; ys, xs = np.nonzero(d); oy, ox = np.nonzero(out)
    e3 = "MET" if out.sum() == 0 else "NOT MET"
    if e3 != "MET": red.append("E3 %s" % view)
    print("== %s | the copy's still %s | px that differ from the held placed rough's: %d%s; of them holding or touching a ball cell %d; E3 outside them %d (bar 0): %s%s" % (
        view, COPY[view], int(d.sum()), (" (x %d..%d y %d..%d)" % (xs.min(), xs.max(), ys.min(), ys.max())) if d.any() else "", int((d & near).sum()), int(out.sum()), e3, (" (x %d..%d y %d..%d, greatest difference %d)" % (ox.min(), ox.max(), oy.min(), oy.max(), int(np.abs(Ar - Ac)[out].max()))) if out.any() else ""))
    for side in ("right", "left"):
        common = sorted(set(P["film", side]) & set(P["rough", side])); ys = np.array([c[0] for c in common]); xs = np.array([c[1] for c in common])
        mf, qf, rgf, lf = lit(Af, ys, xs); mr, qr, rgr, lr = lit(Ar, ys, xs); mc, qc, rgc, lc = lit(Ac, ys, xs); rr = lr / lf; rc = lc / lf
        e1 = "MET" if abs(round(qc, 1) - round(qf, 1)) <= 0.3 + 1e-9 else "NOT MET"; e2 = "MET" if rc[0] - rc[1] <= 0.020 else "NOT MET"
        if e1 != "MET": red.append("E1 %s %s" % (view, side))
        if e2 != "MET": red.append("E2 %s %s" % (view, side))
        print("   his %s eye, %d px | film: RGB %s q %.1f R-G %.1f | placed rough: RGB %s q %.1f R-G %.1f | THE COPY's rough: RGB %s q %.1f (unrounded %.3f against film's %.3f) R-G %.1f | E1 the copy's q against film's, within 0.3: %s" % (
            side, len(common), f3(mf), qf, rgf, f3(mr), qr, rgr, f3(mc), qc, qc, qf, rgc, e1))
        print("      linear over film: placed rough R %.3f G %.3f B %.3f (R less G %.3f) | THE COPY's rough R %.3f G %.3f B %.3f (R less G %.3f) | E2 no more than 0.020: %s | the copy's rough less film, linear %s; less the placed rough, linear %s" % (
            rr[0], rr[1], rr[2], rr[0] - rr[1], rc[0], rc[1], rc[2], rc[0] - rc[1], e2, f4(lc - lf), f4(lc - lr)))
print("NOT MET:", "; ".join(red) if red else "none")
