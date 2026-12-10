#!/usr/bin/env python3
"""lips_gap_mm.py   (run from the clone, PYTHONDONTWRITEBYTECODE=1, under ulimit -v 3000000). A READING after B5928 (4) and B5935 (4): no
make, no draw, no bar moved; nothing written but its print. Report 207 read the dark gap of the lips' line at rest in close px by seat
column; this puts mm beside it from the files, and reads where the lower lip's top stands by column.
THE RECIPE, written before any of its numbers was read (Dec 10, 2026; the clock as I last read it before this line: 10:54:44 AM MT):
 per tier, the close view (13.3 degrees), the earlier rest read restb.<tier>.json, the same map seat px -> close px as
  line12_spot_close.py (thin). Seat columns x 636..649; close rows from the map of seat row (the line's row - 2) to (the line's row + 3).
 mm a close px: from the files alone, the angle at the eye between the winners' points of two px 20 px apart on the region's top row,
  over 20, times the distance from the eye; printed.
 per close column, at the px's middle across and 8 samples a px down: the winner (nearest triangle holding the sample), its normal
  turned to the eye (up part u), its world point.
  FROM THE STILL: the longest unbroken run of DARK px (luma under 50) in the column: its top row, its bottom row, its length.
  FROM THE FILES: THE TURN = the first sample, going down, from which u is 0 or more for 4 samples on end, after 8 samples on end with
   u under 0 have been met: its place in close px, its world height in mm, and the depth step there (the winner's depth at the turn
   less that of the sample before, mm).
 per seat column (the close columns whose middle the map puts in it): the count of close columns with a dark run; the run's mean length
  in px and in mm; the mean top and bottom rows; the mean place of the turn; the turn less the row after the run's bottom (px; near 0
  says the dark ends where the surface turns up); the turn's world height, mean, in mm over the tier's lowest column mean; the depth
  step, mean; and on the seat's line row the share of samples whose winner faces up (u 0 or more).
 then one line a tier: over the close columns that have both, how many have the turn within 1.0 px of the row after the dark run's end.
 No word is made here. It decides nothing and moves no bar."""
import sys, io, contextlib, collections, numpy as np
from PIL import Image
SRC = open("/tmp/vh/eyew/eye_white_why.py").read(); W = {}
with contextlib.redirect_stdout(io.StringIO()): exec(SRC[SRC.index("import sys, io, re, json"):SRC.index("RS = {}; PW = {}; LIN = {}")], W)
raster, ns, SEAT, CLOSE, STILL, lin, enc = W["raster"], W["ns"], W["SEAT"], W["CLOSE"], W["STILL"], W["lin"], W["enc"]
LW = np.array([0.2126, 0.7152, 0.0722]); ROW = {"film": 366, "rough": 365}; BOX = "440,380,760,580"; SX0, SX1 = 636, 649; NS = 8
for t in ("film", "rough"):
    Rs = raster(t, "restb", SEAT, "540,200,760,440"); S = Rs["S"]; sx = (Rs["X"] + Rs["x0b"]) / S; sy = (Rs["Y"] + Rs["y0b"]) / S; nH = Rs["nHead"]; del Rs
    R = raster(t, "restb", CLOSE, BOX); cx = (R["X"] + R["x0b"]) / S; cy = (R["Y"] + R["y0b"]) / S
    n = min(len(sx), len(cx), nH); m = (sx[:n] >= 600) & (sx[:n] <= 690) & (sy[:n] >= 330) & (sy[:n] <= 400) & np.isfinite(cx[:n]) & np.isfinite(cy[:n]); a = np.stack([sx[:n][m], sy[:n][m]], 1); b = np.stack([cx[:n][m], cy[:n][m]], 1)
    rows = []
    for (x, y), (u, v) in zip(a, b): rows.append([x, y, 1, 0, 0, 0, -u * x, -u * y, -u]); rows.append([0, 0, 0, x, y, 1, -v * x, -v * y, -v])
    Hm = np.linalg.svd(np.array(rows), full_matrices=False)[2][-1].reshape(3, 3); Hi = np.linalg.inv(Hm)
    def mp(x, y): p = Hm @ np.array([x, y, 1.0]); return p[0] / p[2], p[1] / p[2]
    def mpi(x, y): p = Hi @ np.array([x, y, 1.0]); return p[0] / p[2], p[1] / p[2]
    r = ROW[t]; gx0, gy0 = mp(SX0, r - 2); gx1, gy1 = mp(SX1 + 1, r + 4); X0, Y0, X1, Y1 = int(np.floor(gx0)), int(np.floor(gy0)), int(np.ceil(gx1)) - 1, int(np.ceil(gy1)) - 1
    bx0, by0, bx1, by1 = map(int, BOX.split(",")); assert bx0 <= X0 and by0 <= Y0 and X1 < bx1 and Y1 < by1, (X0, Y0, X1, Y1)
    Ac = np.asarray(Image.open(STILL[t, "close"]).convert("RGB")).astype(float); LUM = Ac @ LW
    kind = R["kind"]; T = R["T"]; nT = min(len(T), len(kind)); T = T[:nT]; X = R["X"]; Y = R["Y"]; Z = R["Z"]; Pw = R["Pw"]; eye = np.asarray(R["eye"], float)[:3]
    xa, ya, xb, yb, xc, yc = X[T[:, 0]], Y[T[:, 0]], X[T[:, 1]], Y[T[:, 1]], X[T[:, 2]], Y[T[:, 2]]
    lo_x = np.minimum(np.minimum(xa, xb), xc); hi_x = np.maximum(np.maximum(xa, xb), xc); lo_y = np.minimum(np.minimum(ya, yb), yc); hi_y = np.maximum(np.maximum(ya, yb), yc)
    rx0 = X0 * S - R["x0b"]; rx1 = (X1 + 1) * S - R["x0b"]; ry0 = Y0 * S - R["y0b"]; ry1 = (Y1 + 1) * S - R["y0b"]
    near = np.nonzero((hi_x >= rx0) & (lo_x <= rx1) & (hi_y >= ry0) & (lo_y <= ry1) & np.isfinite(lo_x) & np.isfinite(hi_x) & np.isfinite(lo_y) & np.isfinite(hi_y))[0]
    A_, B_, C_ = T[near].T; den = (Y[B_] - Y[C_]) * (X[A_] - X[C_]) + (X[C_] - X[B_]) * (Y[A_] - Y[C_]); okd = abs(den) > 1e-12; den = np.where(okd, den, 1.0)
    NRM = np.cross(Pw[B_] - Pw[A_], Pw[C_] - Pw[A_]); NL = np.linalg.norm(NRM, axis=1); NRM = NRM / np.maximum(NL, 1e-18)[:, None]
    print("== %s | close region x %d..%d y %d..%d | triangles whose box touches it: %d of %d | samples a column: %d" % (t, X0, X1, Y0, Y1, len(near), nT, (Y1 - Y0 + 1) * NS), flush=True)
    def column(xx):
        ys = Y0 + (np.arange((Y1 - Y0 + 1) * NS) + 0.5) / NS; px = (xx + 0.5) * S - R["x0b"]; py = ys * S - R["y0b"]
        la = ((Y[B_] - Y[C_])[None] * (px - X[C_])[None] + (X[C_] - X[B_])[None] * (py[:, None] - Y[C_][None])) / den[None]; lb = ((Y[C_] - Y[A_])[None] * (px - X[C_])[None] + (X[A_] - X[C_])[None] * (py[:, None] - Y[C_][None])) / den[None]; lc = 1 - la - lb
        hit = okd[None] & (la >= 0) & (lb >= 0) & (lc >= 0); z = 1.0 / np.where(hit, la / Z[A_][None] + lb / Z[B_][None] + lc / Z[C_][None], 1.0); z = np.where(hit, z, np.inf); w = z.argmin(1); has = np.isfinite(z[np.arange(len(ys)), w])
        i = np.arange(len(ys)); P = la[i, w][:, None] * Pw[A_[w]] + lb[i, w][:, None] * Pw[B_[w]] + lc[i, w][:, None] * Pw[C_[w]]; nn = NRM[w]; d = ((eye[None] - P) * nn).sum(1); nn = np.where(d[:, None] < 0, -nn, nn)
        return ys, has, np.where(has, nn[:, 1], np.nan), P, np.where(has, z[i, w], np.nan)
    # mm a close px, from the files
    cols = {}
    for xx in range(X0, X1 + 1): cols[xx] = column(xx)
    xa_, xb_ = X0 + 5, X0 + 25; pa = cols[xa_][3][NS // 2]; pb = cols[xb_][3][NS // 2]; va = pa - eye; vb = pb - eye; ang = np.arccos(np.clip(va @ vb / np.linalg.norm(va) / np.linalg.norm(vb), -1, 1)) / 20.0; MM = float(np.linalg.norm(va) * ang * 1000.0)
    print("   mm a close px (the files, at the top row between x %d and x %d): %.4f | the eye to that point: %.1f mm | a seat px: %.3f mm" % (xa_, xb_, MM, np.linalg.norm(va) * 1000.0, MM * (mp(643, r)[0] - mp(642, r)[0])))
    per = {}; both = 0; within = 0
    for xx in range(X0, X1 + 1):
        ys, has, u, P, z = cols[xx]; lum = LUM[Y0:Y1 + 1, xx]; dk = lum < 50; best = None; yy = 0
        while yy < len(dk):
            if dk[yy]:
                e = yy
                while e + 1 < len(dk) and dk[e + 1]: e += 1
                if best is None or e - yy > best[1] - best[0]: best = (yy, e)
                yy = e + 1
            else: yy += 1
        turn = None; neg = 0; seen = False
        for i in range(len(ys) - 3):
            if seen and has[i:i + 4].all() and (u[i:i + 4] >= 0).all(): turn = i; break
            if has[i] and u[i] < 0:
                neg += 1
                if neg >= 8: seen = True
            else: neg = 0
        d = dict(run=None if best is None else (Y0 + best[0], Y0 + best[1], best[1] - best[0] + 1), turn=None if turn is None else (float(ys[turn]), float(P[turn][1] * 1000.0), float((z[turn] - z[turn - 1]) * 1000.0) if turn > 0 and has[turn - 1] else float("nan")))
        sxx = int(np.floor(mpi(xx + 0.5, (Y0 + Y1 + 1) / 2.0)[0])); d["seat"] = sxx
        lo = mp(SX0, r)[1]; hi = mp(SX0, r + 1)[1]; onrow = (ys >= lo) & (ys < hi) & has; d["up"] = (int((u[onrow] >= 0).sum()), int(onrow.sum()))
        per[xx] = d
        if d["run"] and d["turn"]:
            both += 1; within += abs(d["turn"][0] - (d["run"][1] + 1)) <= 1.0
    hs = {}
    for sxx in range(SX0, SX1 + 1):
        L = [per[xx] for xx in per if per[xx]["seat"] == sxx]; tt = [d["turn"][1] for d in L if d["turn"]]
        if tt: hs[sxx] = float(np.mean(tt))
    base = min(hs.values()) if hs else float("nan")
    print("   seat x | close columns (with a dark run) | the run: length px, mm | top row, bottom row | the turn at | turn less the row after the run | the turn's height over the lowest, mm | depth step mm | faces up on the line's row")
    for sxx in range(SX0, SX1 + 1):
        L = [per[xx] for xx in sorted(per) if per[xx]["seat"] == sxx]; Rn = [d["run"] for d in L if d["run"]]; Tn = [d["turn"] for d in L if d["turn"]]; bo = [d for d in L if d["run"] and d["turn"]]
        ln = np.mean([q[2] for q in Rn]) if Rn else float("nan"); up = sum(d["up"][0] for d in L); un = sum(d["up"][1] for d in L)
        print("   x %d | %d (%d) | %4.1f px, %4.2f mm | %s | %s | %s | %s | %s | %d of %d = %.2f" % (sxx, len(L), len(Rn), ln, ln * MM, ("%.1f, %.1f" % (np.mean([q[0] for q in Rn]), np.mean([q[1] for q in Rn]))) if Rn else "-", ("%.2f" % np.mean([q[0] for q in Tn])) if Tn else "none", ("%+.2f" % np.mean([d["turn"][0] - (d["run"][1] + 1) for d in bo])) if bo else "-", ("%.2f" % (hs[sxx] - base)) if sxx in hs else "-", ("%+.2f" % np.nanmean([q[2] for q in Tn])) if Tn else "-", up, un, up / max(un, 1)))
    print("   close columns with both a dark run and a turn: %d of %d; of them the turn within 1.0 px of the row after the run's end: %d" % (both, len(per), within))
    del R
