#!/usr/bin/env python3
"""line12_spot_close.py   (run from the clone, PYTHONDONTWRITEBYTECODE=1). A READING after B5928 (4): no make, no draw, no bar moved; nothing
written but its print. Report 205 found, at the seat, px in the middle columns of the lips' line that the still shows far lighter than the
files' behind-the-lips colour (film x 641..644 y 366; rough x 641..643 y 366). This reads WHAT STANDS THERE in the close stills of the same
page runs (13.3 degrees, the same eye, the same pose), where a seat px is about 6 px wide.
THE RECIPE, written before any of its numbers was read (Dec 10, 2026; the clock as I last read it before this line: 10:40:32 AM MT):
 the two views share the eye, so a seat px maps to a close px by one projective map whatever the depth. The map is fitted (least squares,
  8 numbers; the first form of this tool, c2c2f954, left numpy's svd at its default, which builds a square matrix of side twice the
  points, and was killed by the kernel for memory at 10:42 AM MT before it printed anything; this form builds 9 columns; nothing else changed) on the raster's own projections of the head's points that stand in the seat box x 600..690 y 330..400 in both views; its
  greatest error over those points is printed in close px (if over 1.0 the read is said as not placed).
 per tier, for the seat px x 639..646 on the line's row, the row over and the row under: the close px whose middle lies in the mapped box
  of the seat px; printed: their count; the close still's mean colour (mean in linear light, as sRGB of 255) beside the seat still's px
  (a check of the map: they should be near); the close raster's cells there by kind (shade_sum.py's kinds, 8 x 8 cells a px, on the
  earlier rest read restb.<tier>.json); and how many of those close px are PALE (q under 13 and Rec. 709 luma over 120; q = 100 (R - G) /
  (R + G + B)) and how many read OVER the files (the still's linear luma over the px's unlit linear luma more than 1.0).
 then two grids of the whole mapped region, one character or number a close px: the raster's kind in greatest share (B behind the lips,
  S skin, T teeth, G gums, O tongue, L lining, E ball, X other head, n no head) and the close still's luma; PALE px marked with *.
 No word is made. It decides nothing and moves no bar."""
import sys, io, contextlib, collections, numpy as np
from PIL import Image
SRC = open("/tmp/vh/eyew/eye_white_why.py").read(); W = {}
with contextlib.redirect_stdout(io.StringIO()): exec(SRC[SRC.index("import sys, io, re, json"):SRC.index("RS = {}; PW = {}; LIN = {}")], W)
raster, ns, SEAT, CLOSE, STILL, lin, enc = W["raster"], W["ns"], W["SEAT"], W["CLOSE"], W["STILL"], W["lin"], W["enc"]
LW = np.array([0.2126, 0.7152, 0.0722]); LET = {1: "S", 2: "S", 3: "B", 4: "B", 12: "B", 5: "T", 6: "T", 7: "G", 8: "O", 9: "L", 10: "X", 11: "E"}
def qv(c): c = np.asarray(c, float); return 100 * (c[0] - c[1]) / max(c.sum(), 1)
ROW = {"film": 366, "rough": 365}; BOX = "440,380,760,580"
for t in ("film", "rough"):
    Rs = raster(t, "restb", SEAT, "540,200,760,440"); S = Rs["S"]; sx = (Rs["X"] + Rs["x0b"]) / S; sy = (Rs["Y"] + Rs["y0b"]) / S; nH = Rs["nHead"]; del Rs
    R = raster(t, "restb", CLOSE, BOX); cx = (R["X"] + R["x0b"]) / S; cy = (R["Y"] + R["y0b"]) / S
    n = min(len(sx), len(cx), nH); m = (sx[:n] >= 600) & (sx[:n] <= 690) & (sy[:n] >= 330) & (sy[:n] <= 400) & np.isfinite(cx[:n]) & np.isfinite(cy[:n]); a = np.stack([sx[:n][m], sy[:n][m]], 1); b = np.stack([cx[:n][m], cy[:n][m]], 1)
    rows = []
    for (x, y), (u, v) in zip(a, b): rows.append([x, y, 1, 0, 0, 0, -u * x, -u * y, -u]); rows.append([0, 0, 0, x, y, 1, -v * x, -v * y, -v])
    print("== %s | points in the fit: %d (the fit's matrix %d x 9)" % (t, len(a), len(rows)), flush=True)
    Hm = np.linalg.svd(np.array(rows), full_matrices=False)[2][-1].reshape(3, 3)
    def mp(x, y): p = Hm @ np.array([x, y, 1.0]); return p[0] / p[2], p[1] / p[2]
    err = max(np.hypot(*(np.array(mp(x, y)) - np.array([u, v]))) for (x, y), (u, v) in zip(a, b))
    print("== %s | the map fitted on %d points; greatest error %.3f close px%s | a seat px is %.2f close px wide" % (t, len(a), err, "" if err <= 1.0 else " (OVER 1.0: NOT PLACED)", mp(643, 366)[0] - mp(642, 366)[0]))
    As = np.asarray(Image.open(STILL[t, "seat"]).convert("RGB")).astype(float); Ac = np.asarray(Image.open(STILL[t, "close"]).convert("RGB")).astype(float)
    kind = R["kind"]; T = R["T"]; X = R["X"]; Y = R["Y"]; Z = R["Z"]; UV = R["UV"]; img = R["img"]; Cb = R["Cb"].astype(float); Hh, Ww = img.shape[:2]; bx0, by0, bx1, by1 = map(int, BOX.split(","))
    def px_info(x, y):
        r0, c0, tid, shows = ns["cells_of"](R, x, y, x, y); iy, ix = np.nonzero((tid >= 0) & (tid < len(kind)) & (tid < len(T))); kc = collections.Counter()
        if not len(iy): return "n", float("nan"), kc
        ti = tid[iy, ix]; k = kind[ti]; kc.update(LET.get(int(v), "X") for v in k); hd = np.isin(k, list(LET)) & (k != 11)
        if not hd.any(): return kc.most_common(1)[0][0], float("nan"), kc
        ti = ti[hd]; a_, b_, c_ = T[ti].T; px = ix[hd] + c0 + 0.5; py = iy[hd] + r0 + 0.5
        den = (Y[b_] - Y[c_]) * (X[a_] - X[c_]) + (X[c_] - X[b_]) * (Y[a_] - Y[c_]); den = np.where(abs(den) < 1e-12, 1e-12, den)
        la = ((Y[b_] - Y[c_]) * (px - X[c_]) + (X[c_] - X[b_]) * (py - Y[c_])) / den; lb = ((Y[c_] - Y[a_]) * (px - X[c_]) + (X[a_] - X[c_]) * (py - Y[c_])) / den
        wq = np.clip(np.stack([la / Z[a_], lb / Z[b_], (1 - la - lb) / Z[c_]], 1), 0, None); wq /= np.maximum(wq.sum(1), 1e-12)[:, None]
        try:
            uv = wq[:, 0:1] * UV[a_] + wq[:, 1:2] * UV[b_] + wq[:, 2:3] * UV[c_]; col = lin(img[np.clip((uv[:, 1] * Hh).astype(int), 0, Hh - 1), np.clip((uv[:, 0] * Ww).astype(int), 0, Ww - 1)]) * ((wq[:, 0:1] * Cb[a_] + wq[:, 1:2] * Cb[b_] + wq[:, 2:3] * Cb[c_]) / 255.0); ul = float(col.mean(0) @ LW)
        except IndexError: ul = float("nan")
        return kc.most_common(1)[0][0], ul, kc
    info = {}; r = ROW[t]; gx0, gy0 = mp(639, r - 1); gx1, gy1 = mp(647, r + 2); X0, Y0, X1, Y1 = int(np.floor(gx0)), int(np.floor(gy0)), int(np.ceil(gx1)), int(np.ceil(gy1))
    assert bx0 <= X0 and by0 <= Y0 and X1 <= bx1 and Y1 <= by1, (X0, Y0, X1, Y1)
    for yy in range(Y0, Y1 + 1):
        for xx in range(X0, X1 + 1): info[xx, yy] = px_info(xx, yy)
    pale = lambda c: qv(c) < 13 and float(c @ LW) > 120
    for y in (r - 1, r, r + 1):
        print("   seat y %d (%s)" % (y, "the line's row" if y == r else ("1 over" if y < r else "1 under")))
        for x in range(639, 647):
            u0, v0 = mp(x, y); u1, v1 = mp(x + 1, y + 1); pts = [(xx, yy) for yy in range(int(np.floor(v0)), int(np.ceil(v1)) + 1) for xx in range(int(np.floor(u0)), int(np.ceil(u1)) + 1) if u0 <= xx + 0.5 < u1 and v0 <= yy + 0.5 < v1]
            cs = np.array([Ac[yy, xx] for xx, yy in pts]); mean = np.round(enc(lin(cs).mean(0))); kc = collections.Counter(); [kc.update(info[p][2]) for p in pts]
            np_ = sum(1 for c in cs if pale(c)); nov = sum(1 for p, c in zip(pts, cs) if info[p][1] == info[p][1] and info[p][1] > 0 and float(lin(c) @ LW) / info[p][1] > 1.0)
            print("     x %d | seat still (%d,%d,%d) | close px x %d..%d y %d..%d, %d px, mean (%d,%d,%d) | PALE %d | OVER the files %d | cells %s" % (x, *As[y, x], min(p[0] for p in pts), max(p[0] for p in pts), min(p[1] for p in pts), max(p[1] for p in pts), len(pts), *mean, np_, nov, dict(kc.most_common())))
    print("   the raster's kind, close x %d..%d (across) y %d..%d (down):" % (X0, X1, Y0, Y1))
    for yy in range(Y0, Y1 + 1): print("     y %d  %s" % (yy, "".join(info[xx, yy][0] for xx in range(X0, X1 + 1))))
    print("   the close still's luma (* = PALE), the same px:")
    for yy in range(Y0, Y1 + 1): print("     y %d  %s" % (yy, " ".join(("%3d%s" % (round(float(Ac[yy, xx] @ LW)), "*" if pale(Ac[yy, xx]) else " ")) for xx in range(X0, X1 + 1))))
    del R
