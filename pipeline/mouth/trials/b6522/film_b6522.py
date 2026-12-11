#!/usr/bin/env python3
"""film_b6522.py (WORDS_b6522.md pushed first, 0af983742). B6522 (4): the sums of near_b6488.py and rim_b6510.py on the FILM tier's file
at the same five px, in the rough lay's place. By sum, no draw; opens the stills of b6374 read only, as the lay did."""
import io, contextlib, math, time, json, struct, sys, collections, numpy as np
from scipy import ndimage as ndi
from scipy.spatial import cKDTree
t0 = time.time(); TR = "/home/user/workspace/VR-Poker/pipeline/mouth/trials"; FILM = "/dev/shm/mi/b6522/vince_tip.film.glb"
s = open(f"{TR}/b6439/crack_b6439.py").read(); s = s[:s.index("red = []; n_dbl_px")]; old = "'O = \"/dev/shm/mi/b6439\"'"; assert s.count(old) == 1; s = s.replace(old, "'O = \"/dev/shm/mi/b6522\"'")
with contextlib.redirect_stdout(io.StringIO()): exec(s)  # the rough lay of B6428: P, T, part, tp, placed, project, raster, cells, iou, stills, BOX, PN, den_of, PX, wts, GLB, aim, mid, fw
P_r, T_r, part_r = P.copy(), np.asarray(T).copy(), np.asarray(part).copy(); rho = math.radians(0.25)
STAND = {"c2_seat_r20": 1.00, "c3_seat_l20": 1.21, "c4_draws_seat": 1.00}
def word(d, m): return "inside the miss" if d <= m else ("far outside the miss" if d >= 3 * m else "outside the miss, not far")
def load(p):
    b = open(p, "rb").read(); clen = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + clen]); bin0 = 20 + clen + 8; CT = {5121: "u1", 5123: "<u2", 5125: "<u4", 5126: "<f4"}
    def view(vi, dt, n, off=0): v = j["bufferViews"][vi]; assert not v.get("byteStride"); return np.frombuffer(b, dt, n, bin0 + v.get("byteOffset", 0) + off)
    def acc(i, w):
        a = j["accessors"][i]; n = a["count"]; dt = CT[a["componentType"]]
        out = view(a["bufferView"], dt, n * w, a.get("byteOffset", 0)).reshape(-1, w).copy() if "bufferView" in a else np.zeros((n, w), dt)
        if "sparse" in a: sp = a["sparse"]; ix = view(sp["indices"]["bufferView"], CT[sp["indices"]["componentType"]], sp["count"], sp["indices"].get("byteOffset", 0)); out[ix] = view(sp["values"]["bufferView"], dt, sp["count"] * w, sp["values"].get("byteOffset", 0)).reshape(-1, w)
        return out
    hm = [m for m in j["meshes"] if m.get("name") == "head"][0]; pr = hm["primitives"][0]; names = hm["extras"]["targetNames"]
    R0 = acc(pr["attributes"]["POSITION"], 3).astype(float); pa = np.rint(acc(pr["attributes"]["_PART"], 1).ravel()).astype(int); Tt = acc(pr["indices"], 1).ravel().astype(np.int64).reshape(-1, 3); Pp = R0.copy(); used = 0
    for k, tg in enumerate(pr["targets"]):
        w = float(wts.get(names[k], 0.0))
        if w != 0: Pp = Pp + acc(tg["POSITION"], 3).astype(float) * w; used += 1
    return R0, Pp, Tt, pa, used, len(names)
# ---- 1. the check of my reader on the rough file
R0a, Pa, Ta, pa_, used, nn = load(GLB); dP = float(np.abs(Pa - P_r).max()) if Pa.shape == P_r.shape else float("inf"); sameT = Ta.shape == T_r.shape and bool((Ta == T_r).all()); sameP = pa_.shape == part_r.shape and bool((pa_ == part_r).all()); f1 = dP < 1e-5 and sameT and sameP
print(f"film_b6522.py | 1. my reader on the rough file {GLB}: rows {len(R0a):,}, triangles {len(Ta):,}, shapes {nn} with a weight {used} of the print's {len(wts)}; against the lay's own: the greatest difference of a posed row {dP * 1000:.6f} mm; triangles the same {sameT}; parts the same {sameP} -> (f1) {'HELD' if f1 else 'FELL: (rf1) AT ONCE; the film sum is not run'}", flush=True)
if not f1: print("exit by (rf1)"); sys.exit(0)
# ---- 2. the film file, counts
R0, P, T, part, used, nn = load(FILM); tp = np.where((part[T[:, 0]] == part[T[:, 1]]) & (part[T[:, 1]] == part[T[:, 2]]), part[T[:, 0]], -2); Pw = placed(rho)
print(f"2. the film file {FILM}: rows {len(R0):,}, triangles {len(T):,}, shapes {nn} with a weight {used}; triangles a part: " + ", ".join(f"{PN[k]} {int((tp == k).sum())}" for k in (0, 1, 2, 3, 4, 5, 6, 7, -2)) + f"; rows a part: " + ", ".join(f"{PN[k]} {int((part == k).sum())}" for k in range(8)), flush=True)
tree = cKDTree(R0); g = np.arange(len(R0))
def find(i):
    while g[i] != i: g[i] = g[g[i]]; i = g[i]
    return i
for i, k in tree.query_pairs(1e-6): g[find(i)] = find(k)
G = np.array([find(i) for i in range(len(R0))]); E = {}; EG = {}
for ti, (p0, p1, p2) in enumerate(T.tolist()):
    for i, k in ((p0, p1), (p1, p2), (p2, p0)): E.setdefault((min(i, k), max(i, k)), []).append(ti); gi, gk = int(G[i]), int(G[k]); EG.setdefault((min(gi, gk), max(gi, gk)), []).append((ti, i, k))
def gkey(i, k): return (min(int(G[i]), int(G[k])), max(int(G[i]), int(G[k])))
skinT = tp == 0; allE = [(e, ts) for e, ts in E.items() if any(skinT[t] for t in ts)]; MINE = [(ts[0], e[0], e[1]) for e, ts in allE if len(ts) == 1 and len(EG[gkey(*e)]) == 1]; ndbl = sum(1 for e, ts in allE if len(ts) == 1 and len(EG[gkey(*e)]) > 1)
print(f"   my rule: sides of triangles with a skin triangle on them {len(allE):,}; joined by rows {sum(1 for e, ts in allE if len(ts) >= 2):,}; held by one triangle and doubled by place {ndbl:,}; held by one triangle and by no other place (OPEN) {len(MINE):,}; rows at one place with another (within 0.001 mm at rest): {int((np.bincount(G, minlength=len(G))[G] > 1).sum()):,}, places {len(set(G.tolist())):,}")
_, inv = np.unique(R0, axis=0, return_inverse=True); inv = inv.ravel(); cA = collections.defaultdict(list); cB = collections.defaultdict(list)
for t in np.where(skinT)[0].tolist():
    a, b, c_ = T[t].tolist()
    for i, k in ((a, b), (b, c_), (c_, a)): cA[(min(i, k), max(i, k))].append((t, i, k)); cB[(min(int(inv[i]), int(inv[k])), max(int(inv[i]), int(inv[k])))].append((t, i, k))
nA = sum(1 for v in cA.values() if len(v) == 1); HB = [v[0] for v in cB.values() if len(v) == 1]; nB = len(HB); f2 = nA == 4073 and nB == 846
def closes(t, i, k):
    oth = [o for o, a_, b_ in EG[gkey(i, k)] if o != t]
    if not oth: return "no triangle of the whole head"
    return " and ".join(sorted({("a triangle of mixed parts" if tp[o] == -2 else ("a skin triangle by rows within 0.001 mm, not equal" if tp[o] == 0 else f"a triangle of {PN[int(tp[o])]}")) for o in oth}))
CLB = [closes(*h) for h in HB]; minek = {(min(i, k), max(i, k)) for t, i, k in MINE}; hisk = {(min(i, k), max(i, k)) for t, i, k in HB}; notmine = [q for q, (t, i, k) in enumerate(HB) if (min(i, k), max(i, k)) not in minek]
print(f"   his rules in my sum: skin triangles {int(skinT.sum()):,}; distinct sides {len(cA):,}; rule A {nA:,} (his 4,073); rule B {nB:,} (his 846) -> (f2) {'HELD' if f2 else 'FELL'}")
print(f"   my {len(MINE)} among his {nB}: {len(minek & hisk)}; his that are not mine: {len(notmine)}, closed by: " + "; ".join(f"{k}: {v}" for k, v in collections.Counter(CLB[q] for q in notmine).most_common()))
f3 = 200 <= len(MINE) <= 800 and len(minek & hisk) == len(MINE) and all(CLB[q] == "a triangle of mixed parts" for q in notmine)
held = np.isin(np.arange(len(R0)), T.ravel()); orph = np.where(~held)[0]; gap = np.zeros(len(R0)); multi = np.bincount(G, minlength=len(G))[G] > 1; order = np.argsort(G[multi], kind="stable"); rowsm = np.where(multi)[0][order]; cuts = np.flatnonzero(np.diff(G[rowsm])) + 1
for idx in (np.split(rowsm, cuts) if len(rowsm) else []): gap[idx] = np.linalg.norm(Pw[idx][:, None] - Pw[idx][None], axis=2).max()
parted = np.where(gap > 1e-6)[0]; ph = parted[held[parted]]
print(f"   rows no triangle holds: {len(orph)}" + (f" (rows {int(orph.min())}..{int(orph.max())}; places at rest {len(set(G[orph].tolist()))})" if len(orph) else "") + f"; rows at one place at rest that stand over 0.001 mm apart as posed: {len(parted)}, the greatest {gap.max() * 1000:.4f} mm; of them a triangle holds {len(ph)}" + (f": {ph.tolist()[:12]}, apart {', '.join(f'{gap[r] * 1000:.3f}' for r in ph[:12])} mm" if len(ph) else ""), flush=True)
# ---- 3. the five px
def segd(Xc, Yc, Zc, ia, ib, qx0, qy0):
    ax, ay, bx, by = Xc[ia], Yc[ia], Xc[ib], Yc[ib]; vx, vy = bx - ax, by - ay; L2 = vx * vx + vy * vy
    t = np.clip(((qx0 - ax) * vx + (qy0 - ay) * vy) / np.where(L2 > 0, L2, 1), 0, 1); qx = ax + t * vx; qy = ay + t * vy
    ok = (Zc[ia] > 0.05) & (Zc[ib] > 0.05); zq = 1.0 / ((1 - t) / np.where(ok, Zc[ia], 1) + t / np.where(ok, Zc[ib], 1)); return np.where(ok, np.hypot(qx - qx0, qy - qy0), np.inf), qx, qy, zq
print("==== 3. the five px (px of the ROUGH tier's stills), the film file in the rough lay's place; the miss is the rough lay's, borrowed")
nskin = 0; f5 = True; rf2 = False; rf3 = False; f6near = False; ins_any = []; ins_cov = []; f7 = len(orph) > 0
for key, x, y, p in PX:
    c, pl, pm = stills[key]; X, Y, Z = project(Pw, np.array(c["eye"], float), c["fovDegrees"]); qx0, qy0 = x + 0.5, y + 0.5; ms = STAND[key]
    z8, t8, zP8 = raster(X, Y, Z, 8, (x, y, x, y)); kinds = collections.Counter(PN[int(tp[v])] if v >= 0 else "no face" for v in t8.ravel()); zc = float(np.median(z8[z8 < 1e8])); und = zP8[p] < 1e8; nskin += kinds.get("skin", 0) == 64; rf3 |= kinds.get(PN[p], 0) > 0
    print(f"   {key} ({x}, {y}) the stills' {PN[p]} | the film lay's nearest face by its 64 cells: " + ", ".join(f"{k} {v}" for k, v in kinds.most_common()) + f" | the cover {zc:.3f} m | the film's {PN[p]} lies under {int(und.sum())} of 64 cells" + (f", behind the nearest face by {((zP8[p] - z8)[und] * 1000).min():.2f} to {((zP8[p] - z8)[und] * 1000).max():.2f} mm" if und.any() else "") + f" | the miss {ms:.2f} px")
    bx0, by0 = x - 40, y - 40; zf, tid, zP = raster(X, Y, Z, 4, (bx0, by0, x + 40, y + 40))
    def run(H, CL, name):
        ia = np.array([i for t, i, k in H]); ib = np.array([k for t, i, k in H]); tt = np.array([t for t, i, k in H]); d, qx, qy, zq = segd(X, Y, Z, ia, ib, qx0, qy0); beh = (zq - zc) * 1000
        def tell(q):
            r, cc = int((qy[q] - by0) * 4), int((qx[q] - bx0) * 4)
            if not (0 <= r < zf.shape[0] and 0 <= cc < zf.shape[1]): ft = "outside the 81 px box"
            elif tid[r, cc] < 0: ft = "the lay has no face at that point"
            elif zf[r, cc] >= zq[q] - 0.0005: ft = f"nothing of the lay hides it (the lay's nearest face there: {PN[int(tp[tid[r, cc]])]})"
            else: ft = f"hidden in the lay: {PN[int(tp[tid[r, cc]])]} lies {(zq[q] - zf[r, cc]) * 1000:.1f} mm before it"
            return f"{d[q]:.2f} px away at ({qx[q]:.1f}, {qy[q]:.1f}), rows {int(ia[q])}-{int(ib[q])} of skin triangle {int(tt[q])} ({'faces the eye' if den_of(int(tt[q]), X, Y) < 0 else 'looks away'}), {beh[q]:+.1f} mm against the cover; {ft}" + (f"; closed in the file by {CL[q]}" if CL else "")
        q = int(d.argmin()); w1 = word(d[q], ms); print(f"      {name}, of any depth: {tell(q)}  -> {w1.upper()}"); cov = np.abs(beh) <= 5
        if cov.any(): qc = int(np.where(cov, d, np.inf).argmin()); w2 = word(d[qc], ms); dc = float(d[qc]); print(f"      {name}, within 5 mm of the cover's depth, of {int(cov.sum())}: {tell(qc)}  -> {w2.upper()}")
        else: w2 = "far outside the miss"; dc = float("inf"); print(f"      {name}: none within 5 mm of the cover's depth at its nearest point to this px")
        print(f"         within 5 px: {int((d <= 5).sum())}; within 15 px: {int((d <= 15).sum())}; within the miss: {int((d <= ms).sum())}; within the miss and within 5 mm of the cover's depth: {int(((d <= ms) & cov).sum())}"); return w1, w2, dc
    if MINE: w1, w2, dc = run(MINE, None, "the nearest open edge by my rule"); f5 &= w2 == "far outside the miss"; rf2 |= w2 == "inside the miss"
    else: print("      no open edge by my rule on the film file")
    w1, w2, dc = run(HB, CLB, "the nearest of his rule B edges"); ins_any.append(w1 == "inside the miss"); ins_cov.append(w2 == "inside the miss")
    if (key, x, y) == ("c3_seat_l20", 497, 527): f6near = dc <= 3
    if len(orph): do = np.hypot(X[orph] - qx0, Y[orph] - qy0); qo = int(do.argmin()); f7 &= do.min() > 20; print(f"      the nearest row no triangle holds: row {int(orph[qo])}, {do[qo]:.2f} px away, {(Z[orph[qo]] - zc) * 1000:+.1f} mm against the cover")
    if len(ph): dh = np.hypot(X[ph] - qx0, Y[ph] - qy0); qh = int(dh.argmin()); print(f"      the nearest parted doubled row that a triangle holds: row {int(ph[qh])}, {dh[qh]:.2f} px away, {(Z[ph[qh]] - zc) * 1000:+.1f} mm against the cover, apart as posed {gap[ph[qh]] * 1000:.3f} mm")
    print("", end="", flush=True)
# ---- 4. the check of the place alone, against the ROUGH tier's paint
print("==== 4. the check of the place alone: the film lay against the ROUGH tier's paint (not a miss against a film still; none exists)")
def rim(m): return m & ~ndi.binary_erosion(m, border_value=1)
S = 4; x0, y0, x1, y1 = BOX; Hb, Wb = y1 - y0 + 1, x1 - x0 + 1; f8 = True
for key in STAND:
    c, pl, pm = stills[key]; X, Y, Z = project(Pw, np.array(c["eye"], float), c["fovDegrees"]); zf, tid, zP = raster(X, Y, Z, S, (x0 - 3, y0 - 3, x1 + 3, y1 + 3)); lab = np.where(tid >= 0, tp[np.maximum(tid, 0)], -1)
    def lay(sel, i=0, j=0): return cells(sel[3 * S - j:3 * S - j + Hb * S, 3 * S - i:3 * S - i + Wb * S], S).sum(2) >= S * S // 2
    p1 = pm[1][y0:y1 + 1, x0:x1 + 1]; sel1 = lab == 1; b = sorted(((-iou(lay(sel1, i, j), p1), math.hypot(i, j) / S, i / S, j / S) for i in range(-12, 13) for j in range(-12, 13)))[0]; ov = iou(lay(sel1), p1); f8 &= ov >= 0.80
    anyp = np.zeros(pl.shape[:2], bool)
    for q in pm: anyp |= pm[q]
    lb, n = ndi.label(anyp, structure=np.ones((3, 3))); sz = ndi.sum(anyp, lb, range(1, n + 1)); po = (lb == int(np.argmax(sz)) + 1)[y0:y1 + 1, x0:x1 + 1]; lo = lay((lab >= 1) & (lab <= 5)); pr_, lr = rim(po), rim(lo); dd = ndi.distance_transform_edt(~lr)[pr_] if lr.any() else np.array([np.inf])
    print(f"   {key}: upper teeth overlap {ov:.3f} unmoved, {-b[0]:.3f} when moved {b[2]:+.2f} px right and {b[3]:+.2f} px down ({b[1]:.2f} px); px by the film lay {int(lay(sel1).sum())}, by the rough paint {int(p1.sum())}; the opening {int(lo.sum())} px against the rough paint's {int(po.sum())}; the rough paint's rim to the film lay's rim: the middle one {np.median(dd):.2f} px, the 95th of 100 {np.percentile(dd, 95):.2f} px, the greatest {dd.max():.2f} px", flush=True)
print("==== the forecast, each line as it fell")
print(f"(f1) HELD (above) | (f2) {'HELD' if f2 else 'FELL'}: {nA:,} and {nB:,} | (f3) my rule 200 to 800, all among his, his others closed by mixed parts: {len(MINE)} -> {'HELD' if f3 else 'FELL'}")
print(f"(f4) skin in all 64 cells at 4 or more of the 5 px: at {nskin} -> {'HELD' if nskin >= 4 else 'FELL'} | (f5) my open edges at the cover's depth far outside the miss at all 5 -> {'HELD' if f5 else 'FELL'}")
okf6 = f6near and sum(ins_any) <= 1 and (sum(ins_any) == 0 or ins_any[1]); print(f"(f6) one of his within 3 px of c3 (497, 527) at the cover's depth: {f6near}; his inside the miss, of any depth, by px {ins_any}; within 5 mm of the cover's depth {ins_cov} -> {'HELD' if okf6 else 'FELL'}")
print(f"(f7) rows no triangle holds exist and each over 20 px from each px -> {'HELD' if f7 else 'FELL'} | (f8) upper teeth overlap 0.80 or more in each cell -> {'HELD' if f8 else 'FELL'}")
print(f"(rf1) no | (rf2) an edge no triangle closes inside the miss within 5 mm of the cover's depth: {'YES, AT ONCE' if rf2 else 'no'} | (rf3) the film lay has the stills' part as the nearest face in a cell of one of the 5 px: {'YES, AT ONCE' if rf3 else 'no'}")
print(f"(f9) run time {time.time() - t0:.1f} s")
