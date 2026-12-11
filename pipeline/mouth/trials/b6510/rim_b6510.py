#!/usr/bin/env python3
"""rim_b6510.py (WORDS_b6510.md pushed first, 29c5a220e). B6510 (4): where each cell's greatest rim misses lie, how far each of the 5 px
lies from the paint's own opening, and for c3 (497, 527) how far the 5.39 px miss lies from it. (5): the other builder's two rules laid
in my sum, and the nearest of his 492 to each of the 5 px. By sum, no draw; opens the stills of b6374 read only, as the lay did."""
import io, contextlib, math, time, collections, numpy as np
from scipy import ndimage as ndi
t0 = time.time(); TR = "/home/user/workspace/VR-Poker/pipeline/mouth/trials"
s = open(f"{TR}/b6439/crack_b6439.py").read(); s = s[:s.index("red = []; n_dbl_px")]; old = "'O = \"/dev/shm/mi/b6439\"'"; assert s.count(old) == 1; s = s.replace(old, "'O = \"/dev/shm/mi/b6510\"'")
with contextlib.redirect_stdout(io.StringIO()): exec(s)  # the lay of B6428 and crack_b6439's counts: Pw, T, tp, part, G, E, EG, allE, R0, stills, project, raster, cells, BOX, PN, den_of, PX
STAND = {"c2_seat_r20": 1.00, "c3_seat_l20": 1.21, "c4_draws_seat": 1.00}; S = 4; x0, y0, x1, y1 = BOX
def rim(m): return m & ~ndi.binary_erosion(m, border_value=1)
def word(d, m): return "inside the miss" if d <= m else ("far outside the miss" if d >= 3 * m else "outside the miss, not far")
print(f"rim_b6510.py | the lay as it is (lean +0.25 degrees, 64-bit), head {GLB}; the miss that stands (B6510 (1)): {STAND}", flush=True)
print("==== (a) (b) (c) the paint's opening against the lay's (seams not counted), in the mouth's box " + str(BOX))
RIMS = {}; s1 = None; rs3 = False; DOP = {}
for key in STAND:
    c, pl, pm = stills[key]; X, Y, Z = project(Pw, np.array(c["eye"], float), c["fovDegrees"]); zf, tid, zP = raster(X, Y, Z, S, BOX); cl = cells(np.where(tid >= 0, tp[np.maximum(tid, 0)], -1), S); layo = ((cl >= 1) & (cl <= 5)).sum(2) >= S * S // 2
    anyp = np.zeros(pl.shape[:2], bool); ppart = np.zeros(pl.shape[:2], int)
    for p in pm: anyp |= pm[p]; ppart[pm[p]] = p
    lb, n = ndi.label(anyp, structure=np.ones((3, 3))); sz = ndi.sum(anyp, lb, range(1, n + 1)); big = lb == int(np.argmax(sz)) + 1; po = big[y0:y1 + 1, x0:x1 + 1]
    pr, lr = rim(po), rim(layo); dist = ndi.distance_transform_edt(~lr); d = dist[pr]; rr, cc = np.where(pr); o = np.argsort(-d); far = [(int(cc[i]) + x0, int(rr[i]) + y0, float(d[i]), bool(layo[rr[i], cc[i]])) for i in o if d[i] > 1.5]; RIMS[key] = far
    print(f"   {key}: the paint's opening {int(po.sum())} px, the lay's {int(layo.sum())} px; px of the paint's rim {int(pr.sum())}; the 95th of 100 {np.percentile(d, 95):.2f} px, the greatest {d.max():.2f} px (Report 397 printed {STAND[key]:.2f} at the 95th); rim px over 1.5 px from the lay's rim: {len(far)}")
    for x, y, dd, ins in far[:12]:
        cnt = collections.Counter(PN[int(v)] for v in cl[y - y0, x - x0]); print(f"      ({x}, {y}): {dd:.2f} px from the lay's rim; the paint has {PN[int(ppart[y, x])]} there; the lay by its 16 cells: " + ", ".join(f"{k} {v}" for k, v in cnt.most_common()) + f"; the px lies {'INSIDE the lay opening (the paint has an edge or a hole where the lay is whole)' if ins else 'OUTSIDE the lay opening (the paint has opening where the lay has none)'}")
    if len(far) > 12: print(f"      ... and {len(far) - 12} more, the least of them {far[-1][2]:.2f} px")
    for k2, x, y, p in PX:
        if k2 != key: continue
        D, (iy, ix) = ndi.distance_transform_edt(~big, return_indices=True); own = big & pm[p]; txt = "none of that part in the piece"
        if own.any(): D2, (jy, jx) = ndi.distance_transform_edt(~own, return_indices=True); txt = f"{D2[y, x]:.2f} px away at ({int(jx[y, x])}, {int(jy[y, x])})"
        DOP[(key, x, y)] = float(D[y, x]); print(f"   (b) {key} ({x}, {y}) {PN[p]}: the nearest px of the paint's opening {D[y, x]:.2f} px away at ({int(ix[y, x])}, {int(iy[y, x])}), the paint has {PN[int(ppart[iy[y, x], ix[y, x]])]} there; the nearest px of the paint's {PN[p]} in that piece: {txt}")
    if key == "c3_seat_l20":
        if far:
            g = far[0]; dg = math.hypot(g[0] - 497, g[1] - 527); s1 = dg > 10 and g[3]; rs3 = dg <= 5.39 and not g[3]
            print(f"   (c) c3 (497, 527): the greatest rim miss ({g[2]:.2f} px) is at ({g[0]}, {g[1]}), {dg:.2f} px from it, {'inside' if g[3] else 'outside'} the lay's opening; every rim px over 1.5 px: " + "; ".join(f"({x}, {y}) {dd:.2f} px miss, {math.hypot(x - 497, y - 527):.2f} px from it" for x, y, dd, ins in far[:12]))
        else: print("   (c) c3: no rim px over 1.5 px")
    print("", end="", flush=True)
# ---- (d) the other builder's two rules, laid in my sum
skin = np.where((part[T] == 0).all(1))[0]; assert (tp[skin] == 0).all() and len(skin) == int((tp == 0).sum())
_, inv = np.unique(R0, axis=0, return_inverse=True); inv = inv.ravel()
cA = collections.defaultdict(list); cB = collections.defaultdict(list)
for t in skin:
    a, b, c_ = (int(v) for v in T[t])
    for i, k in ((a, b), (b, c_), (c_, a)): cA[(min(i, k), max(i, k))].append((int(t), i, k)); cB[(min(inv[i], inv[k]), max(inv[i], inv[k]))].append((int(t), i, k))
nA = sum(1 for v in cA.values() if len(v) == 1); HB = [v[0] for v in cB.values() if len(v) == 1]; nB = len(HB); s3 = nA == 1326 and nB == 492
print(f"==== (d) his two rules in my sum: skin triangles {len(skin):,}; distinct sides by the rows' numbers {len(cA):,}; rule A (held by exactly one skin triangle, by the rows' numbers): {nA:,} (his 1,326); rule B (rows with equal stored numbers at rest taken as one; {len(set(inv.tolist())):,} places of {len(R0):,} rows): {nB:,} (his 492) -> {'his rule is laid' if s3 else 'NOT his counts: his rule is NOT laid; the nearest of his 492 stays NOT READ'}", flush=True)
mine = {e for e, ts in allE if len(ts) == 1 and len(EG[(min(G[e[0]], G[e[1]]), max(G[e[0]], G[e[1]]))]) == 1}; hisk = {(min(i, k), max(i, k)) for t, i, k in HB}
def closes(t, i, k):
    oth = [o for o, a_, b_ in EG[(min(G[i], G[k]), max(G[i], G[k]))] if o != t]
    if not oth: return "no triangle of the whole head"
    kinds = {("a triangle of mixed parts" if tp[o] == -2 else ("a skin triangle by rows within 0.001 mm, not equal" if tp[o] == 0 else f"a triangle of {PN[int(tp[o])]}")) for o in oth}; return " and ".join(sorted(kinds))
CL = [closes(t, i, k) for t, i, k in HB]; notmine = [j for j, (t, i, k) in enumerate(HB) if (min(i, k), max(i, k)) not in mine]; rs1 = any(CL[j] == "no triangle of the whole head" for j in notmine)
print(f"   my {len(mine)} open edges among his {nB}: {len(mine & hisk)}; his that are not mine: {len(notmine)}; what closes each of those by my rule: " + "; ".join(f"{k}: {v}" for k, v in collections.Counter(CL[j] for j in notmine).most_common()))
print(f"   of his {nB}, closed by no triangle of the whole head by my rule: {sum(1 for v in CL if v == 'no triangle of the whole head')}")
ha = np.array([i for t, i, k in HB]); hb = np.array([k for t, i, k in HB]); hT = np.array([t for t, i, k in HB]); hopen = np.array([v == "no triangle of the whole head" for v in CL])
def segd(Xc, Yc, Zc, ia, ib, qx0, qy0):
    ax, ay, bx, by = Xc[ia], Yc[ia], Xc[ib], Yc[ib]; vx, vy = bx - ax, by - ay; L2 = vx * vx + vy * vy
    t = np.clip(((qx0 - ax) * vx + (qy0 - ay) * vy) / np.where(L2 > 0, L2, 1), 0, 1); qx = ax + t * vx; qy = ay + t * vy
    ok = (Zc[ia] > 0.05) & (Zc[ib] > 0.05); zq = 1.0 / ((1 - t) / np.where(ok, Zc[ia], 1) + t / np.where(ok, Zc[ib], 1)); return np.where(ok, np.hypot(qx - qx0, qy - qy0), np.inf), qx, qy, zq
print("==== (d) the nearest of his 492 to each of the 5 px, from the px's middle, in its own cell")
n10 = 0; inside_any = 0; rs2 = False; W1 = []; W2 = []
for key, x, y, p in PX:
    c, pl, pm = stills[key]; X, Y, Z = project(Pw, np.array(c["eye"], float), c["fovDegrees"]); qx0, qy0 = x + 0.5, y + 0.5; ms = STAND[key]
    zc = raster(X, Y, Z, 8, (x, y, x, y))[0]; zc = float(np.median(zc[zc < 1e8])); bx0, by0 = x - 40, y - 40; zf, tid, zP = raster(X, Y, Z, 4, (bx0, by0, x + 40, y + 40))
    d, qx, qy, zq = segd(X, Y, Z, ha, hb, qx0, qy0); beh = (zq - zc) * 1000; faces = np.array([den_of(t, X, Y) < 0 for t in hT])
    def tell(q):
        r, cc = int((qy[q] - by0) * 4), int((qx[q] - bx0) * 4)
        if not (0 <= r < zf.shape[0] and 0 <= cc < zf.shape[1]): ft = "outside the 81 px box"
        elif tid[r, cc] < 0: ft = "the lay has no face at that point"
        elif zf[r, cc] >= zq[q] - 0.0005: ft = f"nothing of the lay hides it (the lay's nearest face there: {PN[int(tp[tid[r, cc]])]})"
        else: ft = f"hidden in the lay: {PN[int(tp[tid[r, cc]])]} lies {(zq[q] - zf[r, cc]) * 1000:.1f} mm before it"
        return f"{d[q]:.2f} px away at ({qx[q]:.1f}, {qy[q]:.1f}), rows {int(ha[q])}-{int(hb[q])} of skin triangle {int(hT[q])} ({'faces the eye' if faces[q] else 'looks away'}), {beh[q]:+.1f} mm against the cover; {ft}; closed in the file by {CL[q]}; {'one of my 300' if hopen[q] else 'not one of my 300'}"
    q = int(d.argmin()); w1 = word(d[q], ms); W1.append(w1); inside_any += d[q] <= ms
    print(f"   {key} ({x}, {y}) {PN[p]} | the cover {zc:.3f} m | the miss that stands {ms:.2f} px")
    print(f"      the nearest of his 492, of any depth: {tell(q)}  -> {w1.upper()}")
    cov = np.abs(beh) <= 5
    if cov.any(): qc = int(np.where(cov, d, np.inf).argmin()); w2 = word(d[qc], ms); n10 += d[qc] < 10; inside_any += d[qc] <= ms; print(f"      the nearest of his 492 within 5 mm of the cover's depth, of {int(cov.sum())}: {tell(qc)}  -> {w2.upper()}")
    else: w2 = "far outside the miss"; print("      none of his 492 lies within 5 mm of the cover's depth at its nearest point to this px")
    W2.append(w2); nn = hopen & (d <= ms); rs2 |= bool(nn.any())
    print(f"      of his 492 within 5 px: {int((d <= 5).sum())} (closed by no triangle: {int((hopen & (d <= 5)).sum())}); within 15 px: {int((d <= 15).sum())} (closed by no triangle: {int((hopen & (d <= 15)).sum())}); within the miss: {int((d <= ms).sum())} (closed by no triangle: {int(nn.sum())})", flush=True)
print("==== the forecast, each line as it fell")
g3 = RIMS["c3_seat_l20"]; print(f"(s1) the 5.39 px rim miss over 10 px from c3 (497, 527) and inside the lay's opening -> {'HELD' if s1 else 'FELL'}")
D = DOP; s2 = D[('c2_seat_r20', 504, 545)] < 6 and D[('c3_seat_l20', 497, 527)] < 6 and D[('c3_seat_l20', 528, 556)] >= 4 and D[('c3_seat_l20', 502, 562)] > 10 and D[('c4_draws_seat', 540, 566)] > 10
print(f"(s2) from the paint's opening: {', '.join(f'{k[0][:2]} ({k[1]}, {k[2]}) {v:.2f} px' for k, v in D.items())} -> {'HELD' if s2 else 'FELL'}")
print(f"(s3) my sum gives 1,326 and 492: {nA:,} and {nB:,} -> {'HELD' if s3 else 'FELL'}")
s4 = len(mine & hisk) == len(mine) and all(("mixed parts" in CL[j] or "a triangle of " in CL[j]) and "skin triangle" not in CL[j] for j in notmine)
print(f"(s4) all of my 300 among his 492, and each other closed by a triangle of mixed parts or of another part -> {'HELD' if s4 else 'FELL'}")
print(f"(s5) the nearest of his 492 within 5 mm of the cover's depth under 10 px at 3 or more of the 5 px: at {n10} -> {'HELD' if n10 >= 3 else 'FELL'}; inside the miss that stands at none: {W1} | {W2} -> {'HELD' if inside_any == 0 else 'FELL'}")
print(f"(rs1) one of his 492, not of my 300, closed by no triangle by my rule: {'YES, AT ONCE' if rs1 else 'no'} | (rs2) one of his 492 that no triangle closes, inside the miss at a px: {'YES, AT ONCE' if rs2 else 'no'} | (rs3) the 5.39 px miss within 5.39 px of c3 (497, 527) and outside the lay's opening: {'YES, AT ONCE' if rs3 else 'no'}")
print(f"(s6) run time {time.time() - t0:.1f} s")
