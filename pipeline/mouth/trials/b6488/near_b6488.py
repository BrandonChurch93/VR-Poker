#!/usr/bin/env python3
"""near_b6488.py (WORDS_b6488.md pushed first, 576e5c15e). B6488 (3): for each of the 5 px, the distance in px to the nearest of the
300 open skin edges, to the 68 rows no triangle holds and to the doubled pair, in the lay as it is; beside them the lay's own miss
against the stills in px. By sum, no draw; opens the stills of b6374 read only, as the lay did."""
import io, contextlib, math, re, time, numpy as np
from scipy import ndimage as ndi
t0 = time.time(); TR = "/home/user/workspace/VR-Poker/pipeline/mouth/trials"
s = open(f"{TR}/b6439/crack_b6439.py").read(); s = s[:s.index("red = []; n_dbl_px")]; old = "'O = \"/dev/shm/mi/b6439\"'"; assert s.count(old) == 1; s = s.replace(old, "'O = \"/dev/shm/mi/b6488\"'")
with contextlib.redirect_stdout(io.StringIO()): exec(s)  # the lay of B6428 and crack_b6439's counts: Pw, T, tp, G, E, EG, allE, gap_all, R0, stills, project, raster, cells, BOX, PN, den_of, PX
op = [e for e, ts in allE if len(ts) == 1 and len(EG[(min(G[e[0]], G[e[1]]), max(G[e[0]], G[e[1]]))]) == 1]
ea = np.array([e[0] for e in op]); eb = np.array([e[1] for e in op]); opT = np.array([E[e][0] for e in op])
held = np.isin(np.arange(len(R0)), T.ravel()); orph = np.where(~held)[0]; rows70 = np.where(gap_all > 1e-6)[0]; pair = rows70[held[rows70]]
pairT = np.where(np.isin(T, pair).any(1))[0]; pe = np.array([(T[t][a], T[t][b]) for t in pairT for a, b in ((0, 1), (1, 2), (2, 0))])
print(f"near_b6488.py | the lay as it is (lean +0.25 degrees, 64-bit), head {GLB}; open skin edges {len(op)}; rows no triangle holds {len(orph)}; the parted doubled rows a triangle holds {pair.tolist()}, held by {len(pairT)} triangles", flush=True)
rn2 = not (len(op) == 300 and len(orph) == 68 and pair.tolist() == [1058, 3500])
def segd(Xc, Yc, Zc, ia, ib, qx0, qy0):
    ax, ay, bx, by = Xc[ia], Yc[ia], Xc[ib], Yc[ib]; vx, vy = bx - ax, by - ay; L2 = vx * vx + vy * vy
    t = np.clip(((qx0 - ax) * vx + (qy0 - ay) * vy) / np.where(L2 > 0, L2, 1), 0, 1); qx = ax + t * vx; qy = ay + t * vy
    ok = (Zc[ia] > 0.05) & (Zc[ib] > 0.05); zq = 1.0 / ((1 - t) / np.where(ok, Zc[ia], 1) + t / np.where(ok, Zc[ib], 1)); return np.where(ok, np.hypot(qx - qx0, qy - qy0), np.inf), qx, qy, zq
# ---- the lay's own miss against the stills, c2, c3, c4, in the mouth's box
def rim(m): return m & ~ndi.binary_erosion(m, border_value=1)
def rimdist(pa, la):
    a, b = rim(pa), rim(la)
    if not a.any() or not b.any(): return None
    d = ndi.distance_transform_edt(~b)[a]; return int(a.sum()), float(np.median(d)), float(np.percentile(d, 95)), float(d.max())
def fm(r): return "nothing to measure" if r is None else f"{r[0]} px of the paint's rim; the middle one {r[1]:.2f} px, the 95th of 100 {r[2]:.2f} px, the greatest {r[3]:.2f} px"
print("==== the lay's own miss against the stills, in the mouth's box " + str(BOX))
print("(M0) as B6428's apart.out printed it (shares, not px):")
for ln in open(f"{TR}/b6428/apart.out"):
    if ln.startswith("==== c") and "(L2)" in ln: print("   " + ln.strip()[5:].split(" | ")[0] + " | " + ln.strip().split(" | ")[2][:330])
MISS = {}; S = 4; x0, y0, x1, y1 = BOX; Hb, Wb = y1 - y0 + 1, x1 - x0 + 1; m1max = 0.0
for key in ("c2_seat_r20", "c3_seat_l20", "c4_draws_seat"):
    c, pl, pm = stills[key]; X, Y, Z = project(Pw, np.array(c["eye"], float), c["fovDegrees"]); zf, tid, zP = raster(X, Y, Z, S, (x0 - 3, y0 - 3, x1 + 3, y1 + 3)); lab = np.where(tid >= 0, tp[np.maximum(tid, 0)], -1)
    def lay(sel, i=0, j=0): return cells(sel[3 * S - j:3 * S - j + Hb * S, 3 * S - i:3 * S - i + Wb * S], S).sum(2) >= S * S // 2
    p1 = pm[1][y0:y1 + 1, x0:x1 + 1]; sel1 = lab == 1; sc = sorted(((-iou(lay(sel1, i, j), p1), math.hypot(i, j) / S, i / S, j / S) for i in range(-12, 13) for j in range(-12, 13))); b = sc[0]; m1max = max(m1max, b[1])
    anyp = np.zeros(pl.shape[:2], bool)
    for p in pm: anyp |= pm[p]
    lb, n = ndi.label(anyp, structure=np.ones((3, 3))); sz = ndi.sum(anyp, lb, range(1, n + 1)); big = lb == int(np.argmax(sz)) + 1; ys, xs = np.where(big); po = big[y0:y1 + 1, x0:x1 + 1]
    ro = rimdist(po, lay(((lab >= 1) & (lab <= 5)) | (lab == -2))); rns = rimdist(po, lay((lab >= 1) & (lab <= 5))); r1 = rimdist(p1, lay(sel1)); MISS[key] = ro[2]
    print(f"   {key}: (M1) the lay's upper teeth meet the paint's best when moved {b[2]:+.2f} px right and {b[3]:+.2f} px down ({b[1]:.2f} px); overlap {iou(lay(sel1), p1):.3f} unmoved, {-b[0]:.3f} moved; upper teeth px by the lay {int(lay(sel1).sum())}, by the paint {int(p1.sum())}")
    print(f"      (M2) the opening's rim (the paint's largest piece, {int(big.sum())} px, x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}; the lay's parts 1 to 5 and seams, {int(lay(((lab >= 1) & (lab <= 5)) | (lab == -2)).sum())} px): {fm(ro)}  <- THE MISS of this cell, as worded before the run: {MISS[key]:.2f} px")
    print(f"      (M2, added after the words were pushed) the same with the lay's seams NOT counted as opening ({int(lay((lab >= 1) & (lab <= 5)).sum())} px; the drawer paints no seam triangle): {fm(rns)}")
    print(f"      (M2) the upper teeth's rim: {fm(r1)}", flush=True)
# ---- crack.out's (d) for each px: the nearest cell where the lay has the part as the nearest face
DD = {}; cur = None
for ln in open(f"{TR}/b6439/crack.out"):
    m = re.match(r"==== (\S+) \((\d+), (\d+)\)", ln)
    if m: cur = (m.group(1), int(m.group(2)), int(m.group(3)))
    m = re.search(r"\(d\) from the px's middle: the nearest cell with (.+?) as the nearest face ([\d.]+) px away", ln)
    if m and cur: DD[cur] = (float(m.group(2)), m.group(1))
def word(d, m): return "inside the miss" if d <= m else ("far outside the miss" if d >= 3 * m else "outside the miss, not far")
print("==== the 5 px: distances in px from the px's middle, in its own cell")
n1 = 0; n2 = True; n3 = True; n4 = True; rn1 = False; rn3 = False; w_any = []; w_cov = []
for key, x, y, p in PX:
    c, pl, pm = stills[key]; X, Y, Z = project(Pw, np.array(c["eye"], float), c["fovDegrees"]); qx0, qy0 = x + 0.5, y + 0.5; ms = MISS[key]
    zc = raster(X, Y, Z, 8, (x, y, x, y))[0]; zc = float(np.median(zc[zc < 1e8])); bx0, by0 = x - 40, y - 40; zf, tid, zP = raster(X, Y, Z, 4, (bx0, by0, x + 40, y + 40))
    def front(qx, qy):
        r, cc = int((qy - by0) * 4), int((qx - bx0) * 4)
        if not (0 <= r < zf.shape[0] and 0 <= cc < zf.shape[1]): return None
        return float(zf[r, cc]), (PN[int(tp[tid[r, cc]])] if tid[r, cc] >= 0 else "no face")
    d, qx, qy, zq = segd(X, Y, Z, ea, eb, qx0, qy0); beh = (zq - zc) * 1000; faces = np.array([den_of(t, X, Y) < 0 for t in opT]); q = int(d.argmin())
    def tell(q):
        f = front(qx[q], qy[q]); ft = "outside the 81 px box" if f is None else (f"nothing of the lay in front of it there (the lay's nearest face there: {f[1]}, {(zq[q] - f[0]) * 1000:+.1f} mm before it)" if f[0] >= zq[q] - 0.0005 else f"hidden in the lay: {f[1]} lies {(zq[q] - f[0]) * 1000:.1f} mm before it")
        return f"{d[q]:.2f} px away at ({qx[q]:.1f}, {qy[q]:.1f}), rows {int(ea[q])}-{int(eb[q])} of triangle {int(opT[q])} ({'faces the eye' if faces[q] else 'looks away'}), {zq[q]:.3f} m along the axis = {beh[q]:+.1f} mm against the cover; {ft}"
    print(f"   {key} ({x}, {y}) {PN[p]} | the cover {zc:.3f} m along the axis | THE MISS of this cell {ms:.2f} px")
    print(f"      (1) the nearest open edge of any depth: {tell(q)}"); wa = word(d[q], ms); w_any.append(wa)
    in15 = d <= 15; in5 = d <= 5; n1 += d[q] < 15
    print(f"          open edges within 5 px: {int(in5.sum())}; within 15 px: {int(in15.sum())}" + (f", lying {beh[in15].min():+.1f} to {beh[in15].max():+.1f} mm against the cover, facing the eye {int(faces[in15].sum())}" if in15.any() else "") + f"; within the miss ({ms:.2f} px): {int((d <= ms).sum())}  -> by px alone, of any depth: {wa.upper()}")
    if in15.any() and beh[in15].min() <= 50: n2 = False
    cov = np.abs(beh) <= 5
    if cov.any():
        qc = int(np.where(cov, d, np.inf).argmin()); print(f"      (2) the nearest open edge of the cover (within 5 mm of its depth), of {int(cov.sum())}: {tell(qc)}"); wc = word(d[qc], ms); n2 &= d[qc] > 15; rn1 |= d[qc] <= ms
    else: print(f"      (2) no open edge of the whole head lies within 5 mm of the cover's depth at its nearest point to this px"); wc = "far outside the miss"
    w_cov.append(wc); print(f"          -> an open edge of the cover: {wc.upper()}")
    seen = np.array([faces[i] and d[i] <= 40 and front(qx[i], qy[i]) is not None and front(qx[i], qy[i])[0] >= zq[i] - 0.0005 for i in range(len(op))])
    print(f"      (added after the words were pushed) open edges within 40 px whose triangle faces the eye and whose nearest point nothing of the lay hides: {int(seen.sum())}" + (f"; the nearest: {tell(int(np.where(seen, d, np.inf).argmin()))}" if seen.any() else ""))
    do = np.hypot(X[orph] - qx0, Y[orph] - qy0); qo = int(do.argmin()); n3 &= do.min() > 20
    print(f"      (3) the nearest row no triangle holds: row {int(orph[qo])}, {do[qo]:.2f} px away at ({X[orph[qo]]:.1f}, {Y[orph[qo]]:.1f}), {(Z[orph[qo]] - zc) * 1000:+.1f} mm against the cover; the 68 lie x {X[orph].min():.1f}..{X[orph].max():.1f}, y {Y[orph].min():.1f}..{Y[orph].max():.1f}; within the miss: {int((do <= ms).sum())}")
    dp = np.hypot(X[pair] - qx0, Y[pair] - qy0); dpe = segd(X, Y, Z, pe[:, 0], pe[:, 1], qx0, qy0)[0]; n4 &= dp.min() > 60
    print(f"      (4) the doubled pair: row 1058 {dp[0]:.2f} px away at ({X[pair[0]]:.1f}, {Y[pair[0]]:.1f}), row 3500 {dp[1]:.2f} px away at ({X[pair[1]]:.1f}, {Y[pair[1]]:.1f}), {(Z[pair[0]] - zc) * 1000:+.1f} mm against the cover; the nearest edge of the 8 triangles that hold them {dpe.min():.2f} px away")
    dd = DD.get((key, x, y)); print(f"      (5) by crack.out: the nearest cell where the lay has {dd[1]} as the nearest face: {dd[0]:.2f} px away; the miss is {ms:.2f} px, so the lay's miss {'COULD by itself put the part at this px' if ms >= dd[0] else 'does not reach it'}" if dd else "      (5) crack.out's (d) line not found for this px"); rn3 |= bool(dd) and ms >= dd[0]
    print("", end="", flush=True)
mm = max(MISS.values()); m50 = "see (M2) above"
print("==== the forecast, each line as it fell")
print(f"(n1) open edge of any depth under 15 px at 2 or more of the 5 px: at {n1} of 5 -> {'HELD' if n1 >= 2 else 'FELL'}")
print(f"(n2) every open edge within 15 px lies over 50 mm behind the cover, and no open edge of the cover within 15 px -> {'HELD' if n2 else 'FELL'}")
print(f"(n3) the nearest row no triangle holds over 20 px from each -> {'HELD' if n3 else 'FELL'}")
print(f"(n4) rows 1058 and 3500 over 60 px from each -> {'HELD' if n4 else 'FELL'}")
print(f"(n5) (M1) 1.0 px or under in each cell: the greatest {m1max:.2f} px -> {'HELD' if m1max <= 1.0 else 'FELL'}; (M2) the opening's 95th 3.0 px or under: the greatest {mm:.2f} px -> {'HELD' if mm <= 3.0 else 'FELL'} (the middle ones are printed above)")
print(f"(n6) an open edge of the cover far outside the miss at all 5: {w_cov} -> {'HELD' if all(w == 'far outside the miss' for w in w_cov) else 'FELL'}; an open edge of any depth inside the miss at none: {w_any} -> {'HELD' if all(w != 'inside the miss' for w in w_any) else 'FELL'}")
print(f"(rn1) an open edge of the cover inside the miss at any px: {'YES, AT ONCE' if rn1 else 'no'} | (rn2) counts other than 300, 68, the pair: {'YES, AT ONCE' if rn2 else 'no'} | (rn3) the miss as great as the distance to the lay's nearest cell of the part: {'YES, AT ONCE' if rn3 else 'no'}")
print(f"(n7) run time {time.time() - t0:.1f} s")
