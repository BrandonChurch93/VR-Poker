#!/usr/bin/env python3
"""not_met_why2.py   (run from the clone, PYTHONDONTWRITEBYTECODE=1). A READING (lead's B5928 (4)): no make, no draw, no bar moved; nothing
written but its print. LINE 12, rough R1: not_met_why.py read it NOT MET unlit too (0.085 against film's 0.287) and did not tell paint
from cover. This tells them apart on the line's own px (x 637..647, each column's line px y1 of the lit read), each tier on its own px.
THE RECIPE AND THE WORD, written before any of its numbers was read (Dec 10, 2026; the clock as I last read it before this line: 10:32:24 AM MT):
 a cell's unlit colour, in linear light, is its texel times its point colour (COLOR_0 / 255), as columns_why.py reads it (its source,
  changed only so that texel and point colour are kept apart). The cells of the 11 line px are put in two kinds: BEHIND (behind the lips)
  and SKIN (all other cells that show the head). Per tier and kind: n, share = n / N, mean linear colour, its Rec. 709 luma m.
 The line's unlit linear luma is then L = sum over kinds of share x m (exact). Rough less film: dL = L_r - L_f =
   PAINT PART  sum over kinds of share_r x (m_r - m_f)      (the same surfaces showing, their colour other)
 + COVER PART  sum over kinds of (share_r - share_f) x m_f   (other surfaces showing, at film's colour)      (exact, the two add to dL).
 THE WORD: "paint" when the paint part is over half of dL, "cover" when the cover part is over half of dL; otherwise UNKNOWN.
 Read beside it with no word: per tier and kind the mean texel's luma and the mean point colour's luma apart (linear), so that the paint
  part is seen as picture or as point colour; and the same sum for the px beside the line (2 over and 2 under).
 It decides nothing and moves no bar."""
import sys, io, re, contextlib, subprocess, collections, numpy as np
from PIL import Image
SRC = open("/tmp/vh/linedark/line_dark_sum.py").read(); ns = {}
with contextlib.redirect_stdout(io.StringIO()): exec(SRC[SRC.index("import sys, io, json"):SRC.index("# the sum's own error")], ns)
lin = ns["lin"]; enc = ns["enc"]
STILL = {"film": "/tmp/vh/lower4/drawB/vince_film_seat_rest.png", "rough": "/tmp/vh/normals/draw1_rough_placed/vince_rough_seat_rest.png"}; LY = {"film": 366, "rough": 365}
def q_of(c): c = np.asarray(c, float); s = c[..., 0] + c[..., 1] + c[..., 2]; return np.where(s > 0, 100 * (c[..., 0] - c[..., 1]) / np.maximum(s, 1), 0)
KN = {1: "skin", 2: "skin FLAT", 3: "behind", 4: "behind", 12: "behind", 5: "teeth", 6: "teeth", 7: "gums", 8: "tongue", 9: "lining", 10: "other", 11: "ball", 0: "nothing"}
RES = {}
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
    mid = list(range(637, 648)); LW = np.array([0.2126, 0.7152, 0.0722])
    def gather(pxs):
        acc = {"BEHIND": [[], [], []], "SKIN": [[], [], []]}
        for x, y in pxs:
            c = px_cells(x, y)
            if c is None: continue
            bh = np.isin(c["kind"], [3, 4, 12])
            for nm, m in (("BEHIND", bh), ("SKIN", ~bh)):
                acc[nm][0].append(c["col"][m]); acc[nm][1].append(c["tx"][m]); acc[nm][2].append(c["vc"][m])
        out = {}; N = sum(sum(len(v) for v in acc[k][0]) for k in acc)
        for k in acc:
            col = np.concatenate(acc[k][0]) if acc[k][0] else np.zeros((0, 3)); tx = np.concatenate(acc[k][1]) if acc[k][1] else np.zeros((0, 3)); vc = np.concatenate(acc[k][2]) if acc[k][2] else np.zeros((0, 3))
            n = len(col); out[k] = dict(n=n, share=n / max(N, 1), m=float(col.mean(0) @ LW) if n else 0.0, tx=float(tx.mean(0) @ LW) if n else 0.0, vc=float(vc.mean(0) @ LW) if n else 0.0, vcrgb=vc.mean(0) if n else np.zeros(3))
        return out
    ys = {}
    for x in mid:
        c5 = list(range(row - 2, row + 3)); ys[x] = c5[int(np.argmin([Lm[y, x] for y in c5]))]
    RES[t] = (gather([(x, ys[x]) for x in mid]), gather([(x, ys[x] - 2) for x in mid] + [(x, ys[x] + 2) for x in mid]))
    for nm, g in zip(("the line's 11 px", "the 22 px beside"), RES[t]):
        L = sum(g[k]["share"] * g[k]["m"] for k in g)
        print("== %s | row y %d | %s: unlit linear luma L %.4f (as sRGB of 255: %.1f)" % (t, row, nm, L, float(enc(np.array([L, L, L]))[0])))
        for k in g: print("     %-6s n %4d share %.3f | mean unlit linear luma m %.4f | mean texel's luma %.4f | mean point colour's luma %.4f (R G B %s)" % (k, g[k]["n"], g[k]["share"], g[k]["m"], g[k]["tx"], g[k]["vc"], " ".join("%.3f" % v for v in g[k]["vcrgb"])))
for i, nm in enumerate(("THE LINE'S PX", "the px beside (no word)")):
    f = RES["film"][i]; r = RES["rough"][i]; Lf = sum(f[k]["share"] * f[k]["m"] for k in f); Lr = sum(r[k]["share"] * r[k]["m"] for k in r); dL = Lr - Lf
    pp = sum(r[k]["share"] * (r[k]["m"] - f[k]["m"]) for k in f); cp = sum((r[k]["share"] - f[k]["share"]) * f[k]["m"] for k in f)
    w = "paint" if dL != 0 and pp / dL > 0.5 else ("cover" if dL != 0 and cp / dL > 0.5 else "UNKNOWN")
    print("== %s, rough less film: dL %+.4f = PAINT PART %+.4f (%.0f in 100) + COVER PART %+.4f (%.0f in 100); check %+.6f%s" % (nm, dL, pp, 100 * pp / dL if dL else 0, cp, 100 * cp / dL if dL else 0, pp + cp - dL, (" | THE WORD: %s" % w) if i == 0 else ""))
    print("     paint part by kind: " + "; ".join("%s %+.4f" % (k, r[k]["share"] * (r[k]["m"] - f[k]["m"])) for k in f) + " | cover part by kind: " + "; ".join("%s %+.4f" % (k, (r[k]["share"] - f[k]["share"]) * f[k]["m"]) for k in f))
