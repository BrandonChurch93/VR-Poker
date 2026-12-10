#!/usr/bin/env python3
"""not_met_why.py   (run from the clone, PYTHONDONTWRITEBYTECODE=1). A READING (lead's B5928 (4)): no make, no draw, no placing, no bar moved;
nothing written but its print. LINE 12 of the NOT MET table (the lips' line at rest, bars R1 and R2 of lips_line_rest.py) read UNLIT against LIT
on the same px, both tiers, on the placed pair's files and its held rest stills from seat1.
THE RECIPE AND THE WORDS, written before any of its numbers was read (Dec 10, 2026; the clock as I last read it before this line: 10:29:26 AM MT):
 LIT: lips_line_rest.py's own recipe on the held still (the line's row, each column's line px y1, the lips beside = the px 2 over and 2 under;
  R1 = the middle value over x 637..647 of 1 - line / beside, bar no less than 0.51; R2 = on the line's row the greatest luma of those 11 px
  less their middle value, bar no more than 20).
 UNLIT: the same px (the lit read's own row and y1), each px's colour from the files as columns_why.py reads it (its raster and its px_cells,
  taken from its source unchanged: texel times COLOR_0, mean over the px's cells that show the head, sRGB of 255 rounded, Rec. 709 luma).
 THE WORD for a bar that reads NOT MET lit: "light" when the same bar reads MET unlit; when it reads NOT MET unlit too it is not the light
  alone: "cover" when (R2) the brightest px of the row shows in its greatest share another kind of surface than the 11 px together do;
  otherwise "UNKNOWN" between paint and cover (this tool does not tell them apart), said as not light. A bar MET lit gets no word.
 The kinds of surface on the line's px are printed. It decides nothing and moves no bar."""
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
        uv = wq[:, 0:1] * UV[a] + wq[:, 1:2] * UV[b] + wq[:, 2:3] * UV[c]; col = tex_at(uv) * ((wq[:, 0:1] * Cb[a] + wq[:, 1:2] * Cb[b] + wq[:, 2:3] * Cb[c]) / 255.0)
        return dict(ti=ti, col=col, kind=kind[ti], q=q_of(np.round(enc(col))), pxq=float(q_of(np.round(enc(col.mean(0))))), xmm=(wq * P0[T0[ti]][:, :, 0]).sum(1), ymm=(wq * P0[T0[ti]][:, :, 1]).sum(1), n=len(iy))
    mid = list(range(637, 648)); cols = list(range(624, 664)); lum = lambda v: float(0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2])
    def ul(x, y):
        c = px_cells(x, y)
        if c is None: return float("nan"), collections.Counter()
        return lum(np.round(enc(c["col"].mean(0)))), collections.Counter(KN[int(k)] for k in c["kind"])
    ln_l = []; lp_l = []; ln_u = []; lp_u = []; kl = collections.Counter(); kb = collections.Counter()
    for x in cols:
        c5 = list(range(row - 2, row + 3)); y1 = c5[int(np.argmin([Lm[y, x] for y in c5]))]; ln_l.append(Lm[y1, x]); lp_l.append((Lm[y1 - 2, x] + Lm[y1 + 2, x]) / 2)
        a, ka = ul(x, y1); b, k1 = ul(x, y1 - 2); c_, k2 = ul(x, y1 + 2); ln_u.append(a); lp_u.append((b + c_) / 2)
        if x in mid: kl.update(ka); kb.update(k1); kb.update(k2)
    sl = 1 - np.array(ln_l) / np.array(lp_l); su = 1 - np.array(ln_u) / np.array(lp_u); r1l = float(np.median(sl[13:24])); r1u = float(np.nanmedian(su[13:24]))
    rl = Lm[row, mid]; ru_ = [ul(x, row) for x in mid]; ru = np.array([v[0] for v in ru_]); ovl = float(rl.max() - np.median(rl)); atl = int(np.argmax(rl)); ovu = float(np.nanmax(ru) - np.nanmedian(ru)); atu = int(np.nanargmax(ru))
    krow = collections.Counter(); [krow.update(v[1]) for v in ru_]; kat = ru_[atl][1]; top = lambda k: k.most_common(1)[0][0] if k else "nothing"
    w1 = "-" if r1l >= 0.51 else ("light" if r1u >= 0.51 else "UNKNOWN between paint and cover (not light)")
    w2 = "-" if ovl <= 20 else ("light" if ovu <= 20 else ("cover" if top(kat) != top(krow) else "UNKNOWN between paint and cover (not light)"))
    print("== %s | still %s | the line's row y %d" % (t, STILL[t], row))
    print("   R1 share over x 637..647 | LIT %.3f (line %.1f, beside %.1f) %s | UNLIT on the same px %.3f (line %.1f, beside %.1f) %s | word: %s" % (r1l, np.median(ln_l[13:24]), np.median(lp_l[13:24]), "MET" if r1l >= 0.51 else "NOT MET", r1u, np.nanmedian(ln_u[13:24]), np.nanmedian(lp_u[13:24]), "MET" if r1u >= 0.51 else "NOT MET", w1))
    print("      by column x 637..647: LIT share %s | UNLIT share %s" % (" ".join("%.2f" % v for v in sl[13:24]), " ".join("%.2f" % v for v in su[13:24])))
    print("      cells on the line's px by kind %s | on the px beside %s" % (dict(kl), dict(kb)))
    print("   R2 on the row | LIT greatest less middle %.0f at x %d %s (row %s) | UNLIT %.0f at x %d %s (row %s) | word: %s" % (ovl, mid[atl], "MET" if ovl <= 20 else "NOT MET", " ".join("%.0f" % v for v in rl), ovu, mid[atu], "MET" if ovu <= 20 else "NOT MET", " ".join("%.0f" % v for v in ru), w2))
    print("      cells on the row's 11 px by kind %s | on the lit brightest px (x %d) %s" % (dict(krow), mid[atl], dict(kat)))
