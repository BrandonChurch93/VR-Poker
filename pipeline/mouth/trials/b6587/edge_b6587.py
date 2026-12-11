#!/usr/bin/env python3
# edge_b6587.py (B6587 (c)): by file, no draw. For each of the six cells: the distance in px from the cell to the nearest skin edge of the lay,
# set beside the 1.21 px by which the lay misses the draw at the 95th in c3 (B6510 (1)); how that edge's two triangles meet (both corners shared
# by row, by place alone, or a corner of one lying on the other's edge); and the rows of the corners of the skin triangle the lay puts in front
# and of its neighbours across each edge. The lay: the rough head's file, the page's own printed weights and matrixWorld at frame 46 (b6537's
# probe, pushed at ba2de7b9e), and an eye MADE from setCamera's arguments (made, not read from the page). Reads files; lays nothing; writes its print.
import json, struct, math, numpy as np
GLB = "/dev/shm/mi/b6374/draw/vince_tip.rough.glb"; W = 1080; MISS = 1.21; TOL = 1e-6; LOOSE = 1e-4
CELLS = [("c2_seat_r20", 504, 545, "lining"), ("c3_seat_l20", 497, 527, "lining"), ("c3_seat_l20", 502, 562, "lining"), ("c3_seat_l20", 528, 556, "lower teeth"),
         ("c3_seat_l20", 529, 526, "upper teeth, outside the count rule"), ("c4_draws_seat", 540, 566, "lower teeth")]
OWN = {"c2_seat_r20": 1.00, "c3_seat_l20": 1.21, "c4_draws_seat": 1.00}
PN = {0: "skin", 1: "upper teeth", 2: "lower teeth", 3: "tongue", 4: "gums", 5: "lining", 6: "hair", 7: "brow"}
def say(s): print("edge_b6587.py | " + s)
r74 = json.load(open("/dev/shm/mi/b6374/draw/print.json")); pr = json.load(open("/dev/shm/mi/b6537/draw/probe.json"))
b = open(GLB, "rb").read(); clen = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + clen]); bin0 = 20 + clen + 8; CT = {5121: "u1", 5123: "<u2", 5125: "<u4", 5126: "<f4"}
def view(vi, dt, n, off=0): v = j["bufferViews"][vi]; assert not v.get("byteStride"); return np.frombuffer(b, dt, n, bin0 + v.get("byteOffset", 0) + off)
def acc(i, w):
    a = j["accessors"][i]; n = a["count"]; dt = CT[a["componentType"]]
    out = view(a["bufferView"], dt, n * w, a.get("byteOffset", 0)).reshape(-1, w).copy() if "bufferView" in a else np.zeros((n, w), dt)
    if "sparse" in a:
        sp = a["sparse"]; ix = view(sp["indices"]["bufferView"], CT[sp["indices"]["componentType"]], sp["count"], sp["indices"].get("byteOffset", 0))
        out[ix] = view(sp["values"]["bufferView"], dt, sp["count"] * w, sp["values"].get("byteOffset", 0)).reshape(-1, w)
    return out
d = [x for x in pr["draws"] if x["name"] == "head"][0]; m = [x for x in j["meshes"] if x.get("name") == "head"][0]; p = m["primitives"][0]
R32 = acc(p["attributes"]["POSITION"], 3); R0 = R32.astype(float); TR = acc(p["indices"], 1).ravel().astype(np.int64).reshape(-1, 3); assert len(R0) == d["points"]
M = np.array(d["matrixWorld"], float).reshape(4, 4).T; names = m["extras"]["targetNames"]; MOVE = np.zeros_like(R0); used = 0
for k, tg in enumerate(p["targets"]):
    w = float(d["weights"].get(names[k], 0.0))
    if w != 0: MOVE += acc(tg["POSITION"], 3).astype(float) * w; used += 1
part = np.rint(acc(p["attributes"]["_PART"], 1).ravel()).astype(int)
tp = np.where((part[TR[:, 0]] == part[TR[:, 1]]) & (part[TR[:, 1]] == part[TR[:, 2]]), part[TR[:, 0]], -2); KIND = np.array([PN.get(int(k), "mixed") for k in tp])
V = (R0 + MOVE) @ M[:3, :3].T + M[:3, 3]; A, B, C = V[TR[:, 0]], V[TR[:, 1]], V[TR[:, 2]]
say(f"the head: {len(R0):,} rows, {len(TR):,} triangles, {used} shapes with a weight, the instant frame {r74['frame']['index']} tick {r74['frame']['tick']} (b6374) and the weights and matrixWorld of b6537's probe")
# places: rows that share a rest place, by the file's own 32-bit numbers
_, PK = np.unique(R32, axis=0, return_inverse=True); PK = PK.ravel(); grp = {}
for i, k in enumerate(PK): grp.setdefault(int(k), []).append(i)
multi = [g for g in grp.values() if len(g) > 1]; dif = [max(float(np.linalg.norm(MOVE[x] - MOVE[g[0]])) for x in g[1:]) for g in multi]; ndif = sum(1 for x in dif if x > 1e-9)
say(f"the whole head: {len(grp):,} rest places for {len(R0):,} rows; {len(multi):,} places hold more than one row ({sum(len(g) for g in multi):,} rows); in {ndif:,} of those places the rows carry moves that differ at this instant by more than 0.000001 mm" + (f", the greatest {max(dif) * 1000:.4f} mm" if multi else ""))
_, PKL = np.unique(np.round(R0 / LOOSE).astype(np.int64), axis=0, return_inverse=True); say(f"the whole head, places told apart only to 0.1 mm: {len(set(PKL.ravel().tolist())):,} (the file's own numbers give {len(grp):,})")
EI = TR[:, [0, 1, 2]].ravel(); EJ = TR[:, [1, 2, 0]].ravel(); ET = np.repeat(np.arange(len(TR)), 3); E_ROW = {}; E_PLACE = {}
for t, i, jj in zip(ET.tolist(), EI.tolist(), EJ.tolist()):
    E_ROW.setdefault(frozenset((i, jj)), []).append(t); E_PLACE.setdefault(frozenset((int(PK[i]), int(PK[jj]))), []).append((t, i, jj))
def tsearch(a, bb, T, tol):
    P = R0[a]; ab = R0[bb] - P; L2 = float(ab @ ab)
    def lt(idx): v = R0[idx] - P; s = (v @ ab) / L2; return np.linalg.norm(v - np.outer(s, ab), axis=1), s
    dc, tc = lt(EI); dd, td = lt(EJ); lo = np.minimum(tc, td); hi = np.maximum(tc, td); ov = np.minimum(hi, 1) - np.maximum(lo, 0)
    ok = (dc < tol) & (dd < tol) & (ov > 1e-6) & (ET != T); return [(int(ET[k]), int(EI[k]), int(EJ[k]), float(lo[k]), float(hi[k])) for k in np.where(ok)[0]]
def meet(T, a, bb):
    byrow = [t for t in E_ROW[frozenset((a, bb))] if t != T]
    byplace = [(t, i, jj) for (t, i, jj) in E_PLACE[frozenset((int(PK[a]), int(PK[bb])))] if t != T and t not in byrow]
    tj = [] if (byrow or byplace) else tsearch(a, bb, T, TOL); tjl = [] if (byrow or byplace or tj) else tsearch(a, bb, T, LOOSE)
    kind = "both corners shared by row" if byrow else "by place alone" if byplace else "a corner of one lying on the other's edge" if tj else "a corner of one lying within 0.1 mm of the other's edge" if tjl else "open: no other triangle on it"
    return kind, byrow, byplace, tj or tjl
def proj(eye):
    aim = np.array(r74["setup"]["aim"], float); f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = math.tan(math.radians(70) / 2)
    vv = V - eye; Z = vv @ f; return f, r, u, t, (vv @ r / Z / t + 1) / 2 * W, (1 - vv @ u / Z / t) / 2 * W, Z
def hits(eye, dirs, cand):
    a = A[cand]; e1 = B[cand] - a; e2 = C[cand] - a; out = np.full((len(dirs), len(cand)), np.nan)
    for k, dv in enumerate(dirs):
        h = np.cross(dv, e2); det = (e1 * h).sum(1); ok = np.abs(det) > 1e-18; inv = np.where(ok, 1.0 / np.where(ok, det, 1), 0); s = eye - a; uu = (s * h).sum(1) * inv; q = np.cross(s, e1); vq = (q @ dv) * inv; tt = (e2 * q).sum(1) * inv
        good = ok & (uu >= 0) & (vq >= 0) & (uu + vq <= 1) & (tt > 0.05); out[k, good] = tt[good]
    return out
def pt_seg(pt, a, bb):
    ab = bb - a; L2 = float(ab @ ab); s = 0.0 if L2 == 0 else min(1.0, max(0.0, float((pt - a) @ ab) / L2)); return float(np.linalg.norm(pt - (a + s * ab)))
def cross2(o, a, bb): return (a[0] - o[0]) * (bb[1] - o[1]) - (a[1] - o[1]) * (bb[0] - o[0])
def seg_hit(p1, p2, p3, p4): return (cross2(p3, p4, p1) * cross2(p3, p4, p2) <= 0) and (cross2(p1, p2, p3) * cross2(p1, p2, p4) <= 0)
def sq_seg(x, y, a, bb):
    c = [np.array(q, float) for q in ((x, y), (x + 1, y), (x + 1, y + 1), (x, y + 1))]
    if any(x <= q[0] <= x + 1 and y <= q[1] <= y + 1 for q in (a, bb)) or any(seg_hit(a, bb, c[k], c[(k + 1) % 4]) for k in range(4)): return 0.0
    return min([pt_seg(q, a, bb) for q in c] + [pt_seg(q, c[k], c[(k + 1) % 4]) for q in (a, bb) for k in range(4)])
def rowline(i, X, Y):
    tw = [x for x in grp[int(PK[i])] if x != i]
    tws = "; ".join(f"row {x} ({PN.get(int(part[x]), '?')}), its move differs by {np.linalg.norm(MOVE[x] - MOVE[i]) * 1000:.4f} mm, {math.hypot(X[x] - X[i], Y[x] - Y[i]):.4f} px apart" for x in tw) or "none"
    return f"row {i}: {PN.get(int(part[i]), '?')}, rest ({R0[i][0] * 1000:.3f}, {R0[i][1] * 1000:.3f}, {R0[i][2] * 1000:.3f}) mm, move ({MOVE[i][0] * 1000:.3f}, {MOVE[i][1] * 1000:.3f}, {MOVE[i][2] * 1000:.3f}) mm, px ({X[i]:.3f}, {Y[i]:.3f}) by the made eye; other rows at its rest place: {tws}"
tally = {"within": 0, "tj_near": 0, "tj_any": 0, "place_near": 0, "place_any": 0, "row_near": 0}
for n, (key, x, y, pn) in enumerate(CELLS, 1):
    eye = np.array([c for c in r74["cells"] if c["key"] == key][0]["eye"], float); f, r, u, t, X, Y, Z = proj(eye)
    def ray(px, py): dv = f + (2 * px / W - 1) * t * r + (1 - 2 * py / W) * t * u; return dv / np.linalg.norm(dv)
    tx = X[TR]; ty = Y[TR]; cand = np.where((tx.max(1) >= x - 1) & (tx.min(1) <= x + 2) & (ty.max(1) >= y - 1) & (ty.min(1) <= y + 2) & (Z[TR].min(1) > 0.05))[0]
    g = (np.arange(64) + 0.5) / 64; H = hits(eye, np.array([ray(x + gx, y + gy) for gy in g for gx in g]), cand); cov = {}
    for k in range(H.shape[0]):
        idx = np.where(~np.isnan(H[k]))[0]
        if len(idx): ti = int(cand[idx[np.argmin(H[k][idx])]]); cov[ti] = cov.get(ti, 0) + 1
    hm = hits(eye, ray(x + 0.5, y + 0.5)[None], cand)[0]; T = int(cand[np.nanargmin(hm)]); mid = np.array([x + 0.5, y + 0.5]); P2 = lambda i: np.array([X[i], Y[i]])
    say(f"CELL {n}: {key} px ({x}, {y}), the paint's {pn}. The eye {eye.tolist()} is MADE from setCamera's arguments, not read from the page; every px number below rests on it.")
    say(f"  the lay's first face over 64 x 64 lines of the px: " + ", ".join(f"triangle {ti} ({KIND[ti]}) {c:,} cells" for ti, c in sorted(cov.items(), key=lambda q: -q[1])) + f"; at the px's middle: triangle {T} ({KIND[T]})")
    edges = [(ti, int(TR[ti, k]), int(TR[ti, (k + 1) % 3])) for ti in cov for k in range(3)]; dm = [(pt_seg(mid, P2(a), P2(bb)), ti, a, bb) for (ti, a, bb) in edges if ti == T]; dm.sort()
    dsq = min(sq_seg(x, y, P2(a), P2(bb)) for (ti, a, bb) in edges); dn, _, na, nb = dm[0]; kind, byrow, byplace, tj = meet(T, na, nb)
    say(f"  the nearest skin edge of the lay: rows {na} and {nb} of triangle {T}, {dn:.3f} px from the px's middle; from the px's square the nearest edge of the triangles on it is {dsq:.3f} px (0 means an edge crosses the px)")
    own = OWN[key]
    if dn < MISS: tally["within"] += 1; say(f"  {dn:.3f} px is nearer an edge than the {MISS} px by which the lay misses the draw at the 95th in c3: this cell is not told apart from an edge px." + (f" (This cell's own view misses by {own:.2f} px at the 95th, B6510 (1): {'nearer than that as well' if dn < own else 'NOT nearer than that'}.)" if own != MISS else ""))
    else: say(f"  {dn:.3f} px is NOT nearer an edge than the {MISS} px by which the lay misses the draw at the 95th in c3.")
    say(f"  how the nearest edge's two triangles meet: {kind}")
    tally["tj_near"] += kind.startswith("a corner"); tally["place_near"] += kind == "by place alone"; tally["row_near"] += kind.startswith("both")
    say(f"  the front triangle {T} ({KIND[T]}), its corners:")
    for i in TR[T]: say("    " + rowline(int(i), X, Y))
    anytj = False; anypl = False
    for k in range(3):
        a, bb = int(TR[T, k]), int(TR[T, (k + 1) % 3]); kind, byrow, byplace, tj = meet(T, a, bb); anytj |= kind.startswith("a corner"); anypl |= kind == "by place alone"
        say(f"  edge rows {a} and {bb} ({pt_seg(mid, P2(a), P2(bb)):.3f} px from the middle, {np.linalg.norm(P2(a) - P2(bb)):.3f} px long): {kind}")
        for t2 in byrow: say(f"    neighbour by row: triangle {t2} ({KIND[t2]}), rows {TR[t2].tolist()}; its third corner: " + rowline(int([q for q in TR[t2] if q not in (a, bb)][0]), X, Y))
        for (t2, i2, j2) in byplace:
            say(f"    neighbour by place alone: triangle {t2} ({KIND[t2]}), rows {TR[t2].tolist()}, its edge rows {i2} and {j2}")
            for q in TR[t2]: say("      " + rowline(int(q), X, Y))
        for (t2, i2, j2, lo, hi) in tj:
            say(f"    neighbour on the same line: triangle {t2} ({KIND[t2]}), rows {TR[t2].tolist()}, its edge rows {i2} and {j2} cover {lo:.4f} to {hi:.4f} of this edge's length")
            for q in TR[t2]: say("      " + rowline(int(q), X, Y))
    tally["tj_any"] += anytj; tally["place_any"] += anypl
# the ground: how near an edge a skin px of the lay is in any case, and how skin edges meet, about the cells of each view
for key in ("c2_seat_r20", "c3_seat_l20", "c4_draws_seat"):
    eye = np.array([c for c in r74["cells"] if c["key"] == key][0]["eye"], float); f, r, u, t, X, Y, Z = proj(eye); cs = [(x, y) for (k2, x, y, _) in CELLS if k2 == key]
    x0 = min(q[0] for q in cs) - 30; x1 = max(q[0] for q in cs) + 31; y0 = min(q[1] for q in cs) - 30; y1 = max(q[1] for q in cs) + 31; Wd = x1 - x0; Hd = y1 - y0
    front = np.full((Hd, Wd), -1); depth = np.full((Hd, Wd), np.inf); tx = X[TR]; ty = Y[TR]
    for ti in np.where((tx.max(1) >= x0) & (tx.min(1) <= x1) & (ty.max(1) >= y0) & (ty.min(1) <= y1) & (Z[TR].min(1) > 0.05))[0]:
        ax, bx, cx = tx[ti]; ay, by, cy = ty[ti]; ar = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay)
        if abs(ar) < 1e-12: continue
        ix0 = max(x0, int(math.floor(min(ax, bx, cx)))); ix1 = min(x1, int(math.ceil(max(ax, bx, cx)))); iy0 = max(y0, int(math.floor(min(ay, by, cy)))); iy1 = min(y1, int(math.ceil(max(ay, by, cy))))
        if ix1 <= ix0 or iy1 <= iy0: continue
        gx, gy = np.meshgrid(np.arange(ix0, ix1) + 0.5, np.arange(iy0, iy1) + 0.5); w1 = ((gx - ax) * (cy - ay) - (cx - ax) * (gy - ay)) / ar; w2 = ((bx - ax) * (gy - ay) - (gx - ax) * (by - ay)) / ar; w0 = 1 - w1 - w2
        ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0); z = 1.0 / (w0 / Z[TR[ti, 0]] + w1 / Z[TR[ti, 1]] + w2 / Z[TR[ti, 2]]); sub_d = depth[iy0 - y0:iy1 - y0, ix0 - x0:ix1 - x0]; sub_f = front[iy0 - y0:iy1 - y0, ix0 - x0:ix1 - x0]
        up = ins & (z < sub_d); sub_d[up] = z[up]; sub_f[up] = ti
    ds = []; tris = set()
    for yy in range(Hd):
        for xx in range(Wd):
            ti = int(front[yy, xx])
            if ti < 0 or KIND[ti] != "skin": continue
            mid = np.array([x0 + xx + 0.5, y0 + yy + 0.5]); ds.append(min(pt_seg(mid, np.array([X[TR[ti, k]], Y[TR[ti, k]]]), np.array([X[TR[ti, (k + 1) % 3]], Y[TR[ti, (k + 1) % 3]]])) for k in range(3))); tris.add(ti)
    ds = np.array(ds); kinds = {}; seen = set()
    for ti in tris:
        for k in range(3):
            a, bb = int(TR[ti, k]), int(TR[ti, (k + 1) % 3]); e = frozenset((a, bb))
            if e in seen: continue
            seen.add(e); kd = meet(ti, a, bb)[0]; kinds[kd] = kinds.get(kd, 0) + 1
    say(f"GROUND, {key} (made eye), px x {x0} to {x1 - 1}, y {y0} to {y1 - 1}: {len(ds):,} px whose middle the lay gives to skin; {int((ds < MISS).sum()):,} of them ({100 * float((ds < MISS).mean()):.1f} per cent) lie nearer than {MISS} px to an edge of their own triangle; nearer than 0.5 px {100 * float((ds < 0.5).mean()):.1f} per cent; the middle distance {float(np.median(ds)):.3f} px, the greatest {float(ds.max()):.3f} px")
    say(f"GROUND, {key}: the {len(seen):,} edges of the {len(tris):,} skin triangles in front there meet: " + ", ".join(f"{k}: {v:,}" for k, v in sorted(kinds.items(), key=lambda q: -q[1])))
say(f"THE COUNT, of six cells: nearer than {MISS} px to an edge (by the px's middle): {tally['within']}; the nearest edge met by row: {tally['row_near']}, by place alone: {tally['place_near']}, at a corner lying on an edge: {tally['tj_near']}; cells whose front triangle has ANY edge met by place alone: {tally['place_any']}, ANY edge at a corner lying on an edge: {tally['tj_any']}")
