#!/usr/bin/env python3
"""rough_pale_band.py   (run from the clone, PYTHONDONTWRITEBYTECODE=1, under ulimit -v 3000000). A READING after B5928 (4): no make, no
draw, no bar moved; nothing written but its print. Report 207 found on rough, straight under the gap of the lips' line at rest, a band of
close px that read pale (q under 13, luma over 120) and over the files' unlit level, which the raster calls "behind the lips". This reads
by the files what could stand there: the same surface, or another surface (teeth, gums, tongue) lying right behind it.
THE RECIPE, written before any of its numbers was read (Dec 10, 2026; the clock as I last read it before this line: 10:45:59 AM MT; the first push of this file, 25da0b69, carried here a time I had not read, struck by this commit before any run):
 per tier (rough is the object; film beside it by the same sums), on the close view (13.3 degrees) and the earlier rest read
  restb.<tier>.json, the same region of close px as line12_spot_close.py's grids (the map fitted the same way, thin).
 for each close px, at its middle: EVERY triangle of the head whose projection holds that point, with its depth there (interpolated as
  the raster does), ordered near to far. Check of this tool: the nearest must be the raster's own winner in the cell at the px's middle;
  the count of px where it is not is printed.
 the px are put in four classes by the close still alone: PALE (q under 13 and luma over 120), BRIGHT (luma 100 or more, not pale),
  DARK (luma under 50), REST. Per class: the count; the winners by kind; the stacks (kinds near to far, a repeat written once, four deep
  at most), the six most frequent; the px that hold teeth, gums or tongue anywhere in the stack, and the distance from the winner to the
  first of them (least, median, greatest; in thousandths of the file's unit, mm if the world is in metres); the still's mean colour and
  q; the winner's unlit colour (texel x COLOR_0) mean and q; the first tooth's unlit colour mean and q; the winner's normal, turned to
  the eye: its up part (world y) and its part toward the eye, means.
 then a grid for each tier, a character a close px: the distance from the winner to the first tooth, gum or tongue behind it, in mm
  rounded down (0..9, + for 10 or more, . for none in the stack).
 No word is made here. It decides nothing and moves no bar."""
import sys, io, contextlib, collections, numpy as np
from PIL import Image
SRC = open("/tmp/vh/eyew/eye_white_why.py").read(); W = {}
with contextlib.redirect_stdout(io.StringIO()): exec(SRC[SRC.index("import sys, io, re, json"):SRC.index("RS = {}; PW = {}; LIN = {}")], W)
raster, ns, SEAT, CLOSE, STILL, lin, enc = W["raster"], W["ns"], W["SEAT"], W["CLOSE"], W["STILL"], W["lin"], W["enc"]
LW = np.array([0.2126, 0.7152, 0.0722]); LET = {1: "S", 2: "S", 3: "B", 4: "B", 12: "B", 5: "T", 6: "T", 7: "G", 8: "O", 9: "L", 10: "X", 11: "E"}
def qv(c): c = np.asarray(c, float); return 100 * (c[0] - c[1]) / max(c.sum(), 1)
def col3(c): return "(%d,%d,%d) q %.1f" % (*np.round(c), qv(np.round(c)))
ROW = {"film": 366, "rough": 365}; BOX = "440,380,760,580"
for t in ("rough", "film"):
    Rs = raster(t, "restb", SEAT, "540,200,760,440"); S = Rs["S"]; sx = (Rs["X"] + Rs["x0b"]) / S; sy = (Rs["Y"] + Rs["y0b"]) / S; nH = Rs["nHead"]; del Rs
    R = raster(t, "restb", CLOSE, BOX); cx = (R["X"] + R["x0b"]) / S; cy = (R["Y"] + R["y0b"]) / S
    n = min(len(sx), len(cx), nH); m = (sx[:n] >= 600) & (sx[:n] <= 690) & (sy[:n] >= 330) & (sy[:n] <= 400) & np.isfinite(cx[:n]) & np.isfinite(cy[:n]); a = np.stack([sx[:n][m], sy[:n][m]], 1); b = np.stack([cx[:n][m], cy[:n][m]], 1)
    rows = []
    for (x, y), (u, v) in zip(a, b): rows.append([x, y, 1, 0, 0, 0, -u * x, -u * y, -u]); rows.append([0, 0, 0, x, y, 1, -v * x, -v * y, -v])
    Hm = np.linalg.svd(np.array(rows), full_matrices=False)[2][-1].reshape(3, 3)
    def mp(x, y): p = Hm @ np.array([x, y, 1.0]); return p[0] / p[2], p[1] / p[2]
    r = ROW[t]; gx0, gy0 = mp(639, r - 1); gx1, gy1 = mp(647, r + 2); X0, Y0, X1, Y1 = int(np.floor(gx0)), int(np.floor(gy0)), int(np.ceil(gx1)), int(np.ceil(gy1))
    Ac = np.asarray(Image.open(STILL[t, "close"]).convert("RGB")).astype(float)
    kind = R["kind"]; T = R["T"]; nT = min(len(T), len(kind)); T = T[:nT]; X = R["X"]; Y = R["Y"]; Z = R["Z"]; UV = R["UV"]; img = R["img"]; Cb = R["Cb"].astype(float); Hh, Ww = img.shape[:2]; Pw = R.get("Pw"); eye = R.get("eye")
    xa, ya, xb, yb, xc, yc = X[T[:, 0]], Y[T[:, 0]], X[T[:, 1]], Y[T[:, 1]], X[T[:, 2]], Y[T[:, 2]]
    lo_x = np.minimum(np.minimum(xa, xb), xc); hi_x = np.maximum(np.maximum(xa, xb), xc); lo_y = np.minimum(np.minimum(ya, yb), yc); hi_y = np.maximum(np.maximum(ya, yb), yc)
    rx0 = X0 * S - R["x0b"]; rx1 = (X1 + 1) * S - R["x0b"]; ry0 = Y0 * S - R["y0b"]; ry1 = (Y1 + 1) * S - R["y0b"]
    near = np.nonzero((hi_x >= rx0) & (lo_x <= rx1) & (hi_y >= ry0) & (lo_y <= ry1) & np.isfinite(lo_x) & np.isfinite(hi_x) & np.isfinite(lo_y) & np.isfinite(hi_y))[0]
    print("== %s | region close x %d..%d y %d..%d (%d px) | triangles of the file whose box touches the region: %d of %d" % (t, X0, X1, Y0, Y1, (X1 - X0 + 1) * (Y1 - Y0 + 1), len(near), nT), flush=True)
    A_, B_, C_ = T[near].T; den = (Y[B_] - Y[C_]) * (X[A_] - X[C_]) + (X[C_] - X[B_]) * (Y[A_] - Y[C_]); okd = abs(den) > 1e-12; den = np.where(okd, den, 1.0)
    def unlit(ti, la, lb):
        a_, b_, c_ = T[ti]; wq = np.clip(np.array([la / Z[a_], lb / Z[b_], (1 - la - lb) / Z[c_]]), 0, None); wq /= max(wq.sum(), 1e-12)
        uv = wq[0] * UV[a_] + wq[1] * UV[b_] + wq[2] * UV[c_]; return lin(img[min(max(int(uv[1] * Hh), 0), Hh - 1), min(max(int(uv[0] * Ww), 0), Ww - 1)][:3]) * ((wq[0] * Cb[a_] + wq[1] * Cb[b_] + wq[2] * Cb[c_])[:3] / 255.0)
    def normal(ti, p_at):
        if Pw is None or eye is None: return float("nan"), float("nan")
        a_, b_, c_ = T[ti]; nn = np.cross(Pw[b_] - Pw[a_], Pw[c_] - Pw[a_]); L = np.linalg.norm(nn)
        if L < 1e-15: return float("nan"), float("nan")
        nn = nn / L; e = np.asarray(eye, float)[:3] - p_at; e /= max(np.linalg.norm(e), 1e-12); d = float(nn @ e)
        if d < 0: nn = -nn; d = -d
        return float(nn[1]), d
    cls = collections.defaultdict(lambda: dict(n=0, win=collections.Counter(), stack=collections.Counter(), gap=[], still=[], wun=[], tun=[], up=[], te=[])); grid = {}; bad = 0; zs = []
    for yy in range(Y0, Y1 + 1):
        for xx in range(X0, X1 + 1):
            px = (xx + 0.5) * S - R["x0b"]; py = (yy + 0.5) * S - R["y0b"]
            la = ((Y[B_] - Y[C_]) * (px - X[C_]) + (X[C_] - X[B_]) * (py - Y[C_])) / den; lb = ((Y[C_] - Y[A_]) * (px - X[C_]) + (X[A_] - X[C_]) * (py - Y[C_])) / den; lc = 1 - la - lb
            hit = np.nonzero(okd & (la >= 0) & (lb >= 0) & (lc >= 0))[0]; c = Ac[yy, xx]; lum = float(c @ LW)
            k_ = "PALE" if (qv(c) < 13 and lum > 120) else ("BRIGHT" if lum >= 100 else ("DARK" if lum < 50 else "REST")); d = cls[k_]; d["n"] += 1; d["still"].append(lin(c))
            if not len(hit): grid[xx, yy] = "n"; d["win"]["n"] += 1; continue
            z = 1.0 / (la[hit] / Z[A_[hit]] + lb[hit] / Z[B_[hit]] + lc[hit] / Z[C_[hit]]); o = np.argsort(z); hit = hit[o]; z = z[o]; ti = near[hit]; ks = [LET.get(int(kind[i]), "X") for i in ti]
            r0, c0, tid, shows = ns["cells_of"](R, xx, yy, xx, yy); wcell = int(tid[S // 2, S // 2])
            if wcell != int(ti[0]) and not (0 <= wcell < nT and abs(z[0] - z[list(ti).index(wcell)] if wcell in ti else 1e9) < 1e-9): bad += 1
            zs.append(z[0]); d["win"][ks[0]] += 1; st = [ks[0]]
            for k in ks[1:]:
                if k != st[-1]: st.append(k)
            d["stack"][">".join(st[:4])] += 1; d["wun"].append(unlit(int(ti[0]), la[hit[0]], lb[hit[0]]))
            a_, b_, c_ = T[int(ti[0])]; p_at = None
            if Pw is not None: p_at = la[hit[0]] * Pw[a_] + lb[hit[0]] * Pw[b_] + lc[hit[0]] * Pw[c_]; u_, e_ = normal(int(ti[0]), p_at); d["up"].append(u_); d["te"].append(e_)
            ft = next((i for i, k in enumerate(ks) if k in "TGO"), None)
            if ft is None: grid[xx, yy] = "."
            else:
                g = (z[ft] - z[0]) * 1000.0; d["gap"].append(g); grid[xx, yy] = "+" if g >= 10 else str(int(g))
                if ks[ft] == "T": d["tun"].append(unlit(int(ti[ft]), la[hit[ft]], lb[hit[ft]]))
    print("   check: px where this tool's nearest is not the raster's winner in the px's middle cell: %d of %d | the winners' depth, median %.4f of the file's unit | Pw %s, eye %s" % (bad, (X1 - X0 + 1) * (Y1 - Y0 + 1), float(np.median(zs)), "read" if Pw is not None else "NOT in the raster", "read" if eye is not None else "NOT in the raster"))
    for k_ in ("PALE", "BRIGHT", "DARK", "REST"):
        d = cls[k_]
        if not d["n"]: print("   %-6s 0 px" % k_); continue
        g = np.array(d["gap"]); mean = lambda L: np.round(enc(np.mean(L, 0)))
        print("   %-6s %d px | winners %s | the still's mean %s | the winner's unlit mean %s" % (k_, d["n"], dict(d["win"]), col3(mean(d["still"])), col3(mean(d["wun"])) if d["wun"] else "none"))
        print("          stacks: %s" % ", ".join("%s %d" % kv for kv in d["stack"].most_common(6)))
        print("          px with teeth, gums or tongue in the stack: %d%s | the first tooth's unlit mean %s" % (len(g), (" | from the winner to it, least %.2f, median %.2f, greatest %.2f; under 1.0: %d px, under 2.0: %d px" % (g.min(), np.median(g), g.max(), int((g < 1).sum()), int((g < 2).sum()))) if len(g) else "", col3(mean(d["tun"])) if d["tun"] else "none"))
        if d["up"]: print("          the winner's normal turned to the eye: up part mean %.2f (least %.2f, greatest %.2f) | part toward the eye mean %.2f" % (np.nanmean(d["up"]), np.nanmin(d["up"]), np.nanmax(d["up"]), np.nanmean(d["te"])))
    print("   from the winner to the first tooth, gum or tongue behind it (0..9, + 10 or more, . none), close x %d..%d (across) y %d..%d (down):" % (X0, X1, Y0, Y1))
    for yy in range(Y0, Y1 + 1): print("     y %d  %s" % (yy, "".join(grid[xx, yy] for xx in range(X0, X1 + 1))))
    del R
