#!/usr/bin/env python3
"""line12_r2_columns.py   (run from the clone, PYTHONDONTWRITEBYTECODE=1). A READING after B5928 (4): no make, no draw, no bar moved; nothing
written but its print. LINE 12, film R2 read "light" (lit 56 over the row's middle value, unlit 8). This prints, by column, where the lit
levels stand against what the files hold there, so that the word comes with columns.
THE RECIPE, written before any of its numbers was read (Dec 10, 2026; the clock as I last read it before this line: 10:37:43 AM MT):
 the px: the line's row of the lit read (lips_line_rest.py's own row) in the 11 middle columns x 637..647, and the rows 1 over and 1 under
  it, each tier on its own still and files (rough printed beside film; rough's R2 is MET).
 per px: the still's luma (Rec. 709 on the 8 bit values) and its linear value; the unlit colour from the files as columns_why.py reads it
  (texel times COLOR_0, mean over the px's cells that show the head; luma as sRGB of 255, and linear); the px's cells by kind: BEHIND
  (behind the lips), SKIN (all other head cells), and the cells that show no head; the unlit linear luma of the BEHIND cells and of the
  SKIN cells apart; LIT OVER UNLIT = the still's linear luma over the unlit linear luma (how much light the px keeps).
 over the 11 columns of the line's row, per tier: Pearson's r between the still's linear luma and (a) the SKIN cells' share of the px,
  (b) the unlit linear luma. No word is made here; r is printed so that "the lit levels follow the surface that shows" or "do not" is
  a number. It decides nothing and moves no bar."""
import sys, io, re, contextlib, subprocess, collections, numpy as np
from PIL import Image
SRC = open("/tmp/vh/linedark/line_dark_sum.py").read(); ns = {}
with contextlib.redirect_stdout(io.StringIO()): exec(SRC[SRC.index("import sys, io, json"):SRC.index("# the sum's own error")], ns)
lin = ns["lin"]; enc = ns["enc"]
STILL = {"film": "/tmp/vh/lower4/drawB/vince_film_seat_rest.png", "rough": "/tmp/vh/normals/draw1_rough_placed/vince_rough_seat_rest.png"}; LY = {"film": 366, "rough": 365}
def q_of(c): c = np.asarray(c, float); s = c[..., 0] + c[..., 1] + c[..., 2]; return np.where(s > 0, 100 * (c[..., 0] - c[..., 1]) / np.maximum(s, 1), 0)
KN = {1: "skin", 2: "skin FLAT", 3: "behind", 4: "behind", 12: "behind", 5: "teeth", 6: "teeth", 7: "gums", 8: "tongue", 9: "lining", 10: "other", 11: "ball", 0: "nothing"}
for t in ("film", "rough"):
    out = subprocess.run([sys.executable, "-B", "/tmp/vh/ulrow/lips_rest_outline.py", STILL[t], t, "624", "363", "369"], capture_output=True, text=True, check=True).stdout
    up = [int(v) for v in re.search(r"UPPER LIP px((?:\s+\d+){40})", out).group(1).split()][:28]; row = int(re.search(r"the line's row is y (\d+)", out).group(1)); assert row == LY[t]
    A = np.asarray(Image.open(STILL[t]).convert("RGB")).astype(float); Lm = 0.2126 * A[:, :, 0] + 0.7152 * A[:, :, 1] + 0.0722 * A[:, :, 2]; Q = q_of(A)
    R = ns["D"][t]["R"]; T0 = R["T0"]; T = R["T"]; S = R["S"]; X = R["X"]; Y = R["Y"]; Z = R["Z"]; Pw = R["Pw"]; eye = R["eye"]; kind = R["kind"]; UV = R["UV"]; img = R["img"]; Cb = R["Cb"].astype(float); P0 = R["h"]["P"] * 1000.0
    Hh, Ww = img.shape[:2]; nT0 = len(T0); x0b = R["x0b"]; y0b = R["y0b"]; tidA = R["tid"]
    nrm = np.cross(Pw[T0[:, 1]] - Pw[T0[:, 0]], Pw[T0[:, 2]] - Pw[T0[:, 0]]); faces = (nrm * (eye - Pw[T0[:, 0]])).sum(1) > 0
    won = np.zeros(nT0, bool); w_ = np.unique(tidA[(tidA >= 0) & (tidA < nT0)]); won[w_] = True
    skinNB = np.isin(kind[:nT0], [1, 2]); skinB = np.isin(kind[:nT0], [3, 4, 12])
    cxT = (X[T0].mean(1) + x0b) / S; cyT = (Y[T0].mean(1) + y0b) / S
    def tex_at(uv): return lin(img[np.clip((uv[..., 1] * Hh).astype(int), 0, Hh - 1), np.clip((uv[..., 0] * Ww).astype(int), 0, Ww - 1)])
    def tri_q(ti):
        tr = T0[ti]; w4 = np.array([[1, 1, 1], [4, 1, 1], [1, 4, 1], [1, 1, 4]], float); w4 /= w4.sum(1, keepdims=True)
        uv = np.einsum("kc,ncd->nkd", w4, UV[tr]); col = tex_at(uv) * (np.einsum("kc,ncd->nkd", w4, Cb[tr]) / 255.0); return q_of(np.round(enc(col.mean(1))))
    def px_cells(x, y):
        r0, c0, tid, shows = ns["cells_of"](R, x, y, x, y); ok = (tid >= 0) & (tid < nT0); iy, ix = np.nonzero(ok)
        if not len(iy): return None
        ti = tid[iy, ix]; a, b, c = T0[ti].T; px = ix + c0 + 0.5; py = iy + r0 + 0.5
        den = (Y[b] - Y[c]) * (X[a] - X[c]) + (X[c] - X[b]) * (Y[a] - Y[c]); den = np.where(abs(den) < 1e-12, 1e-12, den)
        la = ((Y[b] - Y[c]) * (px - X[c]) + (X[c] - X[b]) * (py - Y[c])) / den; lb = ((Y[c] - Y[a]) * (px - X[c]) + (X[a] - X[c]) * (py - Y[c])) / den
        wq = np.clip(np.stack([la / Z[a], lb / Z[b], (1 - la - lb) / Z[c]], 1), 0, None); wq /= np.maximum(wq.sum(1), 1e-12)[:, None]
        uv = wq[:, 0:1] * UV[a] + wq[:, 1:2] * UV[b] + wq[:, 2:3] * UV[c]; tx = tex_at(uv); vc = (wq[:, 0:1] * Cb[a] + wq[:, 1:2] * Cb[b] + wq[:, 2:3] * Cb[c]) / 255.0; col = tx * vc
        return dict(tx=tx, vc=vc, ti=ti, col=col, kind=kind[ti], q=q_of(np.round(enc(col))), pxq=float(q_of(np.round(enc(col.mean(0))))), xmm=(wq * P0[T0[ti]][:, :, 0]).sum(1), ymm=(wq * P0[T0[ti]][:, :, 1]).sum(1), n=len(iy))

    mid = list(range(637, 648)); LW = np.array([0.2126, 0.7152, 0.0722]); l1 = lambda v: float(lin(np.array([v, v, v], float))[0])
    for dy in (-1, 0, 1):
        y = row + dy; rec = []
        for x in mid:
            c = px_cells(x, y); lit = float(Lm[y, x]); A3 = lin(A[y, x]); litl = float(A3 @ LW)
            if c is None: rec.append((x, lit, litl, float("nan"), float("nan"), 0, 0, 64, float("nan"), float("nan"))); continue
            bh = np.isin(c["kind"], [3, 4, 12]); nb = int(bh.sum()); ns_ = int((~bh).sum()); ul = float(c["col"].mean(0) @ LW)
            rec.append((x, lit, litl, float(enc(c["col"].mean(0)) @ LW), ul, nb, ns_, 64 - nb - ns_, float(c["col"][bh].mean(0) @ LW) if nb else float("nan"), float(c["col"][~bh].mean(0) @ LW) if ns_ else float("nan")))
        print("== %s | y %d (%s)" % (t, y, "the line's row" if dy == 0 else ("1 over" if dy < 0 else "1 under")))
        for r in rec: print("   x %d | still luma %5.1f (linear %.4f) | unlit luma %5.1f (linear %.4f) | lit over unlit %.2f | cells BEHIND %2d SKIN %2d no head %2d | unlit linear BEHIND %.4f SKIN %.4f" % (r[0], r[1], r[2], r[3], r[4], r[2] / r[4] if r[4] == r[4] and r[4] > 0 else float("nan"), r[5], r[6], r[7], r[8], r[9]))
        if dy == 0:
            a = np.array([r[2] for r in rec]); s = np.array([r[6] / 64.0 for r in rec]); u = np.array([r[4] for r in rec]); pr = lambda p, q: float(np.corrcoef(p, q)[0, 1]) if p.std() > 0 and q.std() > 0 else float("nan")
            print("   over the 11 columns of the line's row: r(still linear, SKIN share) %+.2f | r(still linear, unlit linear) %+.2f | SKIN share by column %s" % (pr(a, s), pr(a, u), " ".join("%.2f" % v for v in s)))
