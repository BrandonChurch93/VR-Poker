#!/usr/bin/env python3
"""columns_why.py   (run from the clone, PYTHONDONTWRITEBYTECODE=1). A READING (lead's B5923 (3)): no make, no draw, no placing, no bar
moved; nothing written but its print. The placed pair's files and the placed pair's held rest stills from seat1 alone.
THE QUESTION: for the columns within 23 mm of the middle where lips_rest_outline.py reads no upper lip today, which is it in each column:
 (A) no red texel of the lip under that column; (B) red texels there but turned from the seat's eye; (C) red texels there and facing
 the eye that the reader still does not count, with the reason by number.
THE RECIPE, written before any of its numbers was read (Dec 10, 2026; the first commit b97aed70 said 10:10 AM MT here, a time I had not read, struck; the clock as I read it after that commit's push: 10:07:27 AM MT; nothing of this tool had run by then):
 the columns: the 28 free of the stick (x 624..651); the reader's own row 'UPPER LIP px' (lips_rest_outline.py <still> <tier> 624 363 369,
  nothing rejudged); a column's place on the head as columns_mm.py reads it (mean rest x, mm, of the cells that show skin not behind the
  lips in the 3 rows over the line's row); the ASKED columns are those with 0 px and |rest x| no more than 23 mm. All 28 are printed, the
  counted ones as the same numbers' control.
 from the STILL (lit), the reader's own way redone here only to print its parts: q = 100 (R - G) / (R + G + B); the line's px y1 = the px
  of least luma within 2 rows of the line's row; skin q = mean q of rows (line's row - 14 .. - 12); peak q = greatest q of the px 2 .. 8
  rows over y1; the reader reads no lip where peak - skin is under 2.0.
 from the FILES (unlit; the raster is shade_sum.py's by line_dark_sum.py, 8 x 8 cells a px, nearest wins, on the page's own rest read
  /tmp/vh/pw/restb.<tier>.json; stick, body, room, light not drawn): a cell's unlit colour is the texel at the cell times its triangle's
  corners' COLOR_0 / 255 weighed by the cell's place in the triangle (in linear light); a px's unlit colour is the mean over its cells that
  show the head, written as sRGB of 255 and rounded; its unlit q as above. Unlit skin q = mean over the same 3 skin rows; unlit peak =
  greatest unlit q of the same 7 px (2 .. 8 over y1).
 a RED cell: a cell showing skin whose own unlit q is no less than the column's unlit skin q + 2.0 (the reader's own step of 2.0).
 the surface NOT SHOWN: the head's skin triangles (not behind the lips, and behind the lips said apart) that win no cell of the raster and
  whose posed middle projects into the column and into the rows y1 - 8 .. y1 + 1; each is TURNED (its face's normal points away from the
  eye) or COVERED (faces the eye, a nearer triangle wins); it is RED when the mean unlit colour of 4 places on it (its middle and the 3
  places halfway from the middle to its corners) has q no less than the column's unlit skin q + 2.0. The winding is checked first: the
  share of the triangles that win a cell and face the eye by this normal is printed.
 THE ANSWER by column, in this order:
  (C) when unlit peak - unlit skin is 2.0 or more: red is there and faces the eye; the reason is said by number (lit peak - lit skin, and
      the lit and unlit q of the skin rows and of the peak's row);
  else (B) when a not-shown skin triangle not behind the lips in the column is RED (count, turned and covered said apart);
  else (A) no red texel of the lip under the column; the count of RED cells shown in the 7 px is printed beside it (cells too few to lift
      a px are said, not hidden).
 It decides nothing and moves no bar."""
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
    print("== %s | still %s | the line's row y %d | winding check: of the %d triangles that win a cell, %d face the eye by the normal used (%.1f in 100)" % (t, STILL[t], row, int(won.sum()), int((won & faces).sum()), 100.0 * (won & faces).sum() / max(won.sum(), 1)))
    rows_ = collections.OrderedDict(); asked = []; ans = {}
    for i, x in enumerate(range(624, 652)):
        c5 = list(range(row - 2, row + 3)); y1 = c5[int(np.argmin([Lm[y, x] for y in c5]))]; skr = [row - 14, row - 13, row - 12]; pkr = [y1 - k for k in range(2, 9)]
        skin_l = float(np.mean([Q[y, x] for y in skr])); pq = [float(Q[y, x]) for y in pkr]; peak_l = max(pq); ypk_l = pkr[int(np.argmax(pq))]
        sc = [px_cells(x, y) for y in skr]; pc = [px_cells(x, y) for y in pkr]
        skin_u = float(np.mean([c["pxq"] for c in sc if c])); uq = [c["pxq"] if c else -99.0 for c in pc]; peak_u = max(uq); ypk_u = pkr[int(np.argmax(uq))]
        xs = np.concatenate([c["xmm"][np.isin(c["kind"], [1, 2])] for y, c in zip(range(row - 3, row), [px_cells(x, y) for y in range(row - 3, row)]) if c]); xmm = float(xs.mean()) if len(xs) else float("nan")
        kc = collections.Counter(); red_sh = 0; n7 = 0; yup = []
        for c in pc:
            if not c: continue
            n7 += c["n"]
            for k_, n_ in zip(*np.unique(c["kind"], return_counts=True)): kc[KN[int(k_)]] += int(n_)
            sk = np.isin(c["kind"], [1, 2]); red_sh += int((sk & (c["q"] >= skin_u + 2.0)).sum()); yup.append(c["ymm"][sk])
        kc["nothing"] += 7 * S * S - n7
        ns_t = ~won & (cxT >= x) & (cxT < x + 1) & (cyT >= y1 - 8) & (cyT < y1 + 2)
        res = {}
        for nm, m in (("skin", skinNB), ("behind", skinB)):
            ii = np.nonzero(ns_t & m)[0]; qq = tri_q(ii) if len(ii) else np.zeros(0); rd = qq >= skin_u + 2.0
            res[nm] = (len(ii), int((~faces[ii]).sum()), int(faces[ii].sum()), int(rd.sum()), int((rd & ~faces[ii]).sum()), int((rd & faces[ii]).sum()), float(qq.max()) if len(ii) else float("nan"))
        skl = float(np.mean([Lm[y, x] for y in skr])); sky = float(np.concatenate([c["ymm"] for c in sc if c]).mean())
        is_asked = up[i] == 0 and abs(xmm) <= 23.0
        if peak_u - skin_u >= 2.0: a_ = "C"
        elif res["skin"][3] > 0: a_ = "B"
        else: a_ = "A"
        if is_asked: asked.append(x); ans[x] = a_
        rows_[x] = dict(up=up[i], xmm=xmm, y1=y1, skin_l=skin_l, peak_l=peak_l, ex_l=peak_l - skin_l, ypk_l=ypk_l - y1, skin_u=skin_u, peak_u=peak_u, ex_u=peak_u - skin_u, ypk_u=ypk_u - y1, q_l_at_u=float(Q[ypk_u, x]), q_u_at_l=uq[pkr.index(ypk_l)],
                        lum_pk=float(Lm[ypk_u, x]), lum_sk=skl, sky=sky, kc=dict(kc), red_sh=red_sh, res=res, asked=is_asked, a=a_, uq=uq, pq=pq)
    def line(nm, f, key): print("   %-34s: " % nm + " ".join((f % key(r)) for r in rows_.values()))
    print("   %-34s: " % "column x" + " ".join("%5d" % x for x in rows_))
    line("ASKED (0 px, within 23 mm) = *", "%5s", lambda r: "*" if r["asked"] else ".")
    line("upper lip px (the reader's)", "%5d", lambda r: r["up"]); line("rest x, mm", "%5.1f", lambda r: r["xmm"]); line("the line's px y1", "%5d", lambda r: r["y1"])
    line("LIT skin q (3 rows 12..14 up)", "%5.1f", lambda r: r["skin_l"]); line("LIT peak q (2..8 over y1)", "%5.1f", lambda r: r["peak_l"]); line("LIT peak - skin (reader: 2.0)", "%5.1f", lambda r: r["ex_l"]); line("LIT peak's row over y1", "%5d", lambda r: -r["ypk_l"])
    line("UNLIT skin q (same 3 rows)", "%5.1f", lambda r: r["skin_u"]); line("UNLIT peak q (same 7 px)", "%5.1f", lambda r: r["peak_u"]); line("UNLIT peak - skin", "%5.1f", lambda r: r["ex_u"]); line("UNLIT peak's row over y1", "%5d", lambda r: -r["ypk_u"])
    line("LIT q at the UNLIT peak's px", "%5.1f", lambda r: r["q_l_at_u"]); line("UNLIT q at the LIT peak's px", "%5.1f", lambda r: r["q_u_at_l"]); line("LIT luma at the UNLIT peak's px", "%5.0f", lambda r: r["lum_pk"]); line("LIT luma of the skin rows", "%5.0f", lambda r: r["lum_sk"]); line("skin rows' rest y, mm", "%5.1f", lambda r: r["sky"])
    for k_ in ("skin", "skin FLAT", "behind", "lining", "teeth", "nothing"): line("cells of the 7 px showing " + k_, "%5d", lambda r, k_=k_: r["kc"].get(k_, 0))
    line("RED cells shown in the 7 px", "%5d", lambda r: r["red_sh"])
    line("not shown, skin: triangles", "%5d", lambda r: r["res"]["skin"][0]); line("  of them TURNED from the eye", "%5d", lambda r: r["res"]["skin"][1]); line("  of them COVERED", "%5d", lambda r: r["res"]["skin"][2])
    line("  RED of them", "%5d", lambda r: r["res"]["skin"][3]); line("  RED and TURNED", "%5d", lambda r: r["res"]["skin"][4]); line("  RED and COVERED", "%5d", lambda r: r["res"]["skin"][5]); line("  their greatest unlit q", "%5.1f", lambda r: r["res"]["skin"][6])
    line("not shown, behind the lips: tri.", "%5d", lambda r: r["res"]["behind"][0]); line("  RED of them", "%5d", lambda r: r["res"]["behind"][3])
    line("THE ANSWER (A, B or C)", "%5s", lambda r: r["a"])
    print("   the ASKED columns: %d (x %s) | (A) no red texel under the column: %s | (B) red but not shown: %s | (C) red, facing the eye, not counted: %s" % (len(asked), asked, [x for x in asked if ans[x] == "A"], [x for x in asked if ans[x] == "B"], [x for x in asked if ans[x] == "C"]))
    for x in asked:
        r = rows_[x]; print("     x %d: %s | LIT q of the 7 px (2..8 over y1): %s | UNLIT: %s" % (x, r["a"], " ".join("%.1f" % v for v in r["pq"]), " ".join("%.1f" % v for v in r["uq"])))
