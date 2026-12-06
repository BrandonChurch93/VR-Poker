"""Blender: an ear cut by ear_cut.py reduced to a tier's triangles and unwrapped in two charts (B1184 (1)).

    blender -b --python ear_reduce.py -- --cut <ear_cut.film.hisLeft.npz> --side 1 --triangles 1400 --leastEdge 1.5 --out <ear_low.film.hisLeft.npz>

Blender's frame is (X, Y, Z) = (x, -z, y) of the head's, metres. The rim's saw of his tiny triangles is drawn together to edges of at least --leastEdge mm first
(as the hair's was), every loop of the rim but the longest is filled, the reducer (collapse) brings the piece to --triangles, and the piece is unwrapped
(minimum stretch) in two charts: the triangles that face away from the head's side (--side 1 his left, -1 his right; the ear's outer face and the skin round it)
and those that face back or in (the ear's back); with --splitY <mm> (or `half`: the height that halves its area) the outer chart is two, over and under that height (so each fits a low band of the head's picture). A chart's small islands go to their neighbours.
With --head <the tier's head file> the piece is WELDED along the run of the hole's edge that lies on his skin (ear_cut.py's loop points within 0.3 mm of his
surface, joined by loop edges; runs of fewer than --leastArc 4 points are left): his triangles with a point beyond that edge (its nearest place on the head's
net within --weldOver 1 mm (more where a coarse tier's skin stands off his surface) is a triangle that stays, within --weldOut 8 mm of the run and not past its ends) or within --weldIn 1.0 mm of it are taken out BEFORE the
reducer; AFTER it the head's own edge points are added at their own places (to the float) and the strip between them and the piece's edge there (rim edges
within --weldNear 4 mm of the run and not past its ends, the longest run of them) is filled with triangles: the head's edge and the piece's edge are gone along
point by point; of all the ways to do so the one with the fewest triangles that face against his surface under them is taken, then the least sum of the new
edges' lengths. Where the head's edge turns back on itself at a point (a tooth of the hole) the three points are taken as one triangle of the piece. First a step of the piece's edge that runs back along the run is drawn together, and a point of it beyond the head's edge or nearer it than
--weldLeast 0.7 mm is set that far inside, on his surface. With --weldPast N the run takes up to N more points of the hole's edge at each end while they lie within --weldPastMm 3.5 mm of his surface (the head's skin where it goes in under his hair's edge). With --samePlace 1 the head's points that stand at one place (a seam of its unwrapping) count as one point of the hole's edge; with --weldBridge 1 a point of the edge off his surface between two on it joins the run; --weldYMost <mm> ends every run at that height. Past the run's ends (under his hair) the piece keeps its lap. `weld` names, for each point, the head's point it stands on (-1 none); `weldNo` that point's normal in the head file.
Writes co (mm, the head's frame), tri, uvc (the unwrapping at each corner, Blender's own scale), chart (a triangle's chart) and `said`.
"""
import sys, json, math
import bpy, bmesh
import numpy as np
from mathutils.bvhtree import BVHTree
from mathutils import Vector

a = sys.argv[sys.argv.index("--") + 1:]; arg = dict(zip(a[0::2], a[1::2])); SIDE = float(arg["--side"]); TARGET = int(arg["--triangles"]); LEAST = float(arg.get("--leastEdge", 1.5)) / 1000.0
BACK = float(arg.get("--backCos", -0.15))
Z = np.load(arg["--cut"]); co = Z["co"].astype(np.float64) / 1000.0; tri = Z["tri"]
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
me = bpy.data.meshes.new("ear"); me.vertices.add(len(co)); me.loops.add(len(tri) * 3); me.polygons.add(len(tri))
me.vertices.foreach_set("co", np.c_[co[:, 0], -co[:, 2], co[:, 1]].astype(np.float32).ravel()); me.loops.foreach_set("vertex_index", tri.ravel().astype(np.int32))
me.polygons.foreach_set("loop_start", np.arange(0, len(tri) * 3, 3, dtype=np.int32)); me.polygons.foreach_set("loop_total", np.full(len(tri), 3, np.int32)); me.update(calc_edges=True); me.validate()
ob = bpy.data.objects.new("ear", me); bpy.context.scene.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob; ob.select_set(True)
bm = bmesh.new(); bm.from_mesh(me); bm.normal_update(); BVH = BVHTree.FromBMesh(bm.copy())
hi = dict(points=len(bm.verts), triangles=len(bm.faces), edgesOnTheRim=sum(1 for e in bm.edges if e.is_boundary))
chains = []; welded = []
if "--head" in arg:
    # ---- the weld, first half: his triangles beyond the run of the hole's edge that lies on his skin, or within --weldIn of it, are taken out before the reducer
    import os
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import ear_glbio as glbio
    Jh, Bh = glbio.load(arg["--head"]); Mh = glbio.read_mesh(Jh, Bh, "head"); Q = Mh["P"].astype(np.float32); HT = Mh["T"].astype(np.int64); QN = Mh["N"].astype(np.float64)
    Qb = np.c_[Q[:, 0], -Q[:, 2], Q[:, 1]].astype(np.float32); goes = np.zeros(len(HT), bool); goes[Z["goes"]] = True
    e_ = np.sort(np.r_[HT[:, [0, 1]], HT[:, [1, 2]], HT[:, [2, 0]]], axis=1); et = np.tile(np.arange(len(HT)), 3); key = e_[:, 0] * 1000000 + e_[:, 1]
    lpk = np.intersect1d(np.unique(key[goes[et]]), np.unique(key[~goes[et]])); ea = lpk // 1000000; eb = lpk % 1000000; on = np.zeros(len(Q), bool); on[Z["loop"][Z["loopOnSkin"]]] = True
    YMOST = float(arg.get("--weldYMost", 1e9)) / 1000.0; on &= Q[:, 1] <= YMOST     # no weld above this height (where the hole's edge of a coarse tier goes in under the ear's root and his hair)
    if int(arg.get("--samePlace", 0)):      # the head's points that stand at one place (a seam of its unwrapping) are one point of the hole's edge: the run goes on across the seam
        _, first, inv_ = np.unique(Q, axis=0, return_index=True, return_inverse=True); canon = first[inv_.ravel()]; np.logical_or.at(on, canon, on.copy()); on = on[canon]; ea = canon[ea]; eb = canon[eb]
        pr_ = np.unique(np.c_[np.minimum(ea, eb), np.maximum(ea, eb)], axis=0); pr_ = pr_[pr_[:, 0] != pr_[:, 1]]; ea = pr_[:, 0]; eb = pr_[:, 1]
    bridged = 0
    if int(arg.get("--weldBridge", 0)):     # a point of the hole's edge that stands off his surface (within --weldPastMm) between two that lie on it is taken into the run
        nb = {}
        for x, y in zip(ea.tolist(), eb.tolist()): nb.setdefault(x, []).append(y); nb.setdefault(y, []).append(x)
        for v, ns in nb.items():
            if not on[v] and len(ns) == 2 and on[ns[0]] and on[ns[1]]:
                dist = BVH.find_nearest(tuple(map(float, Qb[v])))[3]
                if dist is not None and dist <= float(arg.get("--weldPastMm", 3.5)) / 1000.0: on[v] = True; bridged += 1
    keep_ = on[ea] & on[eb]
    adj = {}
    for x, y in zip(ea[keep_].tolist(), eb[keep_].tolist()): adj.setdefault(x, []).append(y); adj.setdefault(y, []).append(x)
    seen = set()
    for st in sorted(k for k, v in adj.items() if len(v) == 1):
        if st in seen: continue
        ch = [st]; seen.add(st); cur = st
        while True:
            nx = [v for v in adj[cur] if v not in seen]
            if not nx: break
            cur = nx[0]; ch.append(cur); seen.add(cur)
        chains.append(ch)
    chains = [c for c in chains if len(c) >= int(arg.get("--leastArc", 4))]
    # the run goes on under his hair's edge: at each end up to --weldPast points more of the hole's edge are taken while they lie within --weldPastMm of his surface
    PASTN = int(arg.get("--weldPast", 0)); PASTMM = float(arg.get("--weldPastMm", 3.5)) / 1000.0; adjAll = {}; past = 0
    for x, y in zip(ea.tolist(), eb.tolist()): adjAll.setdefault(x, []).append(y); adjAll.setdefault(y, []).append(x)
    for c in chains:
        for end in (0, -1):
            for _ in range(PASTN):
                cur = c[end]; inrun = set(c); nx = [v for v in adjAll[cur] if v not in inrun]
                if len(nx) != 1: break
                loc, n_, idx, dist = BVH.find_nearest(tuple(map(float, Qb[nx[0]])))
                if dist is None or dist > PASTMM or Q[nx[0], 1] > YMOST: break
                if end == 0: c.insert(0, nx[0])
                else: c.append(nx[0])
                past += 1
    OVER = float(arg.get("--weldOver", 1.0)) / 1000.0
    DELTA = float(arg.get("--weldIn", 1.0)) / 1000.0; RR = float(arg.get("--weldOut", 8.0)) / 1000.0; NEAR = float(arg.get("--weldNear", 4.0)) / 1000.0
    def arc_dist(ch, VC, cum=None):
        A = Qb[ch].astype(np.float64); S0_ = A[:-1]; D_ = A[1:] - A[:-1]; L2 = (D_ * D_).sum(1); dmin = np.full(len(VC), 1e9); atEnd = np.zeros(len(VC), bool); par = np.zeros(len(VC))
        for i0 in range(0, len(VC), 4000):
            V_ = VC[i0:i0 + 4000]; tt = np.clip(((V_[:, None] - S0_[None]) * D_[None]).sum(2) / L2[None], 0, 1); dd = np.linalg.norm(V_[:, None] - (S0_[None] + tt[:, :, None] * D_[None]), axis=2); sg = dd.argmin(1)
            dmin[i0:i0 + 4000] = dd.min(1); tm = tt[np.arange(len(V_)), sg]; atEnd[i0:i0 + 4000] = ((sg == 0) & (tm <= 0)) | ((sg == len(S0_) - 1) & (tm >= 1))
            if cum is not None: par[i0:i0 + 4000] = cum[sg] + tm * np.sqrt(L2[sg])
        return (dmin, atEnd, par) if cum is not None else (dmin, atEnd)
    VC0 = np.array([v.co[:] for v in bm.verts]); lo = VC0.min(0) - 0.012; hi_ = VC0.max(0) + 0.012; nearT = np.nonzero(((Qb[HT] > lo) & (Qb[HT] < hi_)).all(2).all(1))[0]
    hb = BVHTree.FromPolygons([tuple(map(float, q)) for q in Qb], [tuple(map(int, t_)) for t_ in HT[nearT]]); gfl = goes[nearT]
    for ch in chains:
        bm.verts.ensure_lookup_table(); bm.verts.index_update(); VC = np.array([v.co[:] for v in bm.verts]); dmin, atEnd = arc_dist(ch, VC); out_ = np.zeros(len(VC), bool)
        for i in np.nonzero(dmin < RR)[0]:
            loc, n_, idx, dist = hb.find_nearest(bm.verts[int(i)].co); out_[i] = idx is not None and (not gfl[idx]) and dist < OVER
        go = ((out_ & (dmin < RR) & ~atEnd) | (dmin < DELTA)); kill = [f for f in bm.faces if any(go[v.index] for v in f.verts)]
        bmesh.ops.delete(bm, geom=kill, context="FACES"); left = set(bm.faces); parts = []
        while left:
            f = left.pop(); g = [f]; stk = [f]
            while stk:
                x = stk.pop()
                for e in x.edges:
                    for y in e.link_faces:
                        if y in left: left.discard(y); g.append(y); stk.append(y)
            parts.append(g)
        parts.sort(key=len, reverse=True); scraps = sum(len(g) for g in parts[1:])
        if scraps: bmesh.ops.delete(bm, geom=[f for g in parts[1:] for f in g], context="FACES")
        for v in [v for v in bm.verts if not v.link_faces]: bm.verts.remove(v)
        Lm = np.linalg.norm(np.diff(Qb[ch].astype(np.float64), axis=0), axis=1) * 1000
        welded.append(dict(theHolesEdgePointsOnHisSkinInARun=len(ch), itsEdges=len(ch) - 1, itsEdgeMm_median_most=[round(float(np.median(Lm)), 2), round(float(Lm.max()), 2)], hisTrianglesTakenOutOfThePiece=len(kill), scrapsTakenOut=scraps,
                           weldInMm=DELTA * 1000, weldOutMm=RR * 1000, weldNearMm=NEAR * 1000))
    bm.verts.index_update(); bm.edges.ensure_lookup_table(); bm.faces.ensure_lookup_table(); bm.normal_update()


def loops_of(bm):
    left = {e for e in bm.edges if e.is_boundary}; out = []
    while left:
        e = left.pop(); g = [e]; st = [e]
        while st:
            x = st.pop()
            for v in x.verts:
                for y in v.link_edges:
                    if y in left: left.discard(y); g.append(y); st.append(y)
        out.append(g)
    return sorted(out, key=len, reverse=True)


lp = loops_of(bm); filled = 0
for g in lp[1:]:
    f0 = len(bm.faces); bmesh.ops.holes_fill(bm, edges=g, sides=len(g) + 1); filled += len(bm.faces) - f0
bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3])
n0 = sum(1 for e in bm.edges if e.is_boundary)
for _ in range(200):
    short = sorted((e for e in bm.edges if e.is_boundary and e.calc_length() < LEAST), key=lambda e: e.calc_length()); used = set(); pick = []
    for e in short:
        p, q = e.verts
        if len({x.other_vert(p).index for x in p.link_edges} & {x.other_vert(q).index for x in q.link_edges}) != 1: continue
        ring = {v.index for f in e.link_faces for v in f.verts}
        if ring & used: continue
        used |= ring; pick.append(e)
    if not pick: break
    bmesh.ops.collapse(bm, edges=pick, uvs=False); bm.verts.index_update()
bmesh.ops.dissolve_degenerate(bm, dist=1e-8, edges=bm.edges[:]); n1 = sum(1 for e in bm.edges if e.is_boundary)
bm.to_mesh(me); bm.free()
m = ob.modifiers.new("d", "DECIMATE"); m.decimate_type = "COLLAPSE"; m.ratio = TARGET / len(me.polygons); m.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier="d")
bm = bmesh.new(); bm.from_mesh(me); WL = bm.verts.layers.int.new("weld"); WNO = {}
def arc_run(ch):
    """the piece's rim edges with both points within --weldNear of the run and not past its ends: the longest run of them, in order, with each point's place along the run (m)"""
    bm.verts.index_update(); A = Qb[ch].astype(np.float64); cum = np.r_[0, np.cumsum(np.linalg.norm(np.diff(A, axis=0), axis=1))]
    d_, atEnd, par = arc_dist(ch, np.array([v.co[:] for v in bm.verts]), cum); nb_ = {}; ok = lambda v: d_[v.index] < NEAR and not atEnd[v.index]
    for e in bm.edges:
        if e.is_boundary and ok(e.verts[0]) and ok(e.verts[1]): nb_.setdefault(e.verts[0], []).append(e); nb_.setdefault(e.verts[1], []).append(e)
    runs = []
    for st in [v for v, es in nb_.items() if len(es) == 1]:
        vs = [st]; es_ = []; cur = st; prev = None
        while True:
            es = [e for e in nb_[cur] if e is not prev]
            if not es: break
            prev = es[0]; es_.append(prev); cur = prev.other_vert(cur); vs.append(cur)
            if len(nb_[cur]) != 2: break
        runs.append((vs, es_))
    if not runs: return None      # no edge of the piece runs near this run of the head's edge: the run is left unwelded and counted
    vs, es_ = max(runs, key=lambda r: len(r[1])); u = [par[v.index] for v in vs]
    if u[-1] < u[0]: vs.reverse(); es_.reverse(); u.reverse()
    return vs, es_, u, len({e for es in nb_.values() for e in es}), cum
NORIM = []
for ci, ch in enumerate(chains):
    if arc_run(ch) is None: NORIM.append(len(ch)); continue
    drawn = 0
    for _ in range(80):      # a step of the piece's edge that runs back along the run is drawn together, so the strip cannot fold
        vs, es_, u, newE, cum = arc_run(ch); back = [j for j in range(len(es_)) if u[j + 1] < u[j] - 1e-7]
        if not back: break
        bmesh.ops.collapse(bm, edges=[es_[back[0]]], uvs=False); drawn += 1; bm.verts.ensure_lookup_table(); bm.edges.ensure_lookup_table(); bm.faces.ensure_lookup_table()
    # a point of the piece's edge that stands beyond the head's edge or nearer it than --weldLeast is set that far inside it, on his surface
    A = Qb[ch].astype(np.float64); S0_ = A[:-1]; D_ = A[1:] - A[:-1]; L2 = (D_ * D_).sum(1); LEASTIN = float(arg.get("--weldLeast", 0.7)) / 1000.0; set_in = 0; dep = []
    for jv, v in enumerate(vs):
        c = np.array(v.co[:]); tt = np.clip(((c - S0_) * D_).sum(1) / L2, 0, 1); cps = S0_ + tt[:, None] * D_; dd = np.linalg.norm(c - cps, axis=1); sg = int(dd.argmin()); cp_ = cps[sg]; d_ = float(dd[sg])
        loc, n_, idx, dist = hb.find_nearest(v.co); outside = idx is not None and (not gfl[idx]) and dist < OVER
        if outside or d_ < LEASTIN:
            dirn = (cp_ - c) if outside else (c - cp_); dirn = dirn / max(np.linalg.norm(dirn), 1e-12); loc2, n2, i2, d2 = BVH.find_nearest(tuple(cp_ + dirn * LEASTIN)); v.co = loc2; set_in += 1; d_ = LEASTIN
        dep.append(d_)
    av = []
    for hid, q in zip(ch, Qb[ch]):
        v = bm.verts.new(tuple(map(float, q))); v[WL] = int(hid) + 1; av.append(v)
    # the strip as one flat outline (place along the run, depth inside it), cut into triangles there
    avz = list(av); cumz = list(cum); k = len(avz); m = len(vs); LA = [np.array(v.co[:]) for v in avz]; LB = [np.array(v.co[:]) for v in vs]
    def facing(p, q, r):
        """a triangle's turn against his surface under its middle: > 0 one way, < 0 the other"""
        c = (p + q + r) / 3.0; loc, n_, idx, dist = BVH.find_nearest(tuple(c)); return float(np.dot(np.cross(q - p, r - p), np.array(n_[:]))) if n_ is not None else 0.0
    def zip_(way):
        """the strip's triangles. way 0: by place along the run alone. Else: of all the ways to go point by point along the two edges, the one with the fewest triangles
        that turn against his surface, then the least sum of new edges' lengths (each state (i, j) reached from (i - 1, j) or (i, j - 1))"""
        if way == 0:
            i = j = 0; out = []
            while i < k - 1 or j < m - 1:
                if j == m - 1 or (i < k - 1 and cumz[i + 1] <= u[j + 1]): out.append(((avz[i], avz[i + 1], vs[j]), (LA[i], LA[i + 1], LB[j]))); i += 1
                else: out.append(((avz[i], vs[j + 1], vs[j]), (LA[i], LB[j + 1], LB[j]))); j += 1
            return out
        BIG = 10.0; cost = np.full((k, m), np.inf); cost[0, 0] = 0.0; frm = np.zeros((k, m), np.int8)
        for i in range(k):
            for j in range(m):
                if i > 0:
                    c = cost[i - 1, j] + np.linalg.norm(LA[i] - LB[j]) + (BIG if facing(LA[i - 1], LA[i], LB[j]) * way <= 0 else 0.0)
                    if c < cost[i, j]: cost[i, j] = c; frm[i, j] = 1
                if j > 0:
                    c = cost[i, j - 1] + np.linalg.norm(LA[i] - LB[j]) + (BIG if facing(LA[i], LB[j], LB[j - 1]) * way <= 0 else 0.0)
                    if c < cost[i, j]: cost[i, j] = c; frm[i, j] = 2
        i, j = k - 1, m - 1; out = []
        while i > 0 or j > 0:
            if frm[i, j] == 1: out.append(((avz[i - 1], avz[i], vs[j]), (LA[i - 1], LA[i], LB[j]))); i -= 1
            else: out.append(((avz[i], vs[j], vs[j - 1]), (LA[i], LB[j], LB[j - 1]))); j -= 1
        return out[::-1]
    first = zip_(0); way = 1.0 if sum(np.sign(facing(*c)) * np.linalg.norm(np.cross(c[1] - c[0], c[2] - c[0])) for _, c in first) > 0 else -1.0
    # a tooth of the hole: the head's edge turns back on itself at a point (the step after it runs against the step before) and the triangle of the three points
    # lies on the piece's side, facing as his surface does. The piece takes that triangle, and the strip is laid along the edge without the tooth's tip
    # It is done only where the strip otherwise has a triangle turned against his surface, and only if it leaves fewer of them
    def nfold(st): return sum(1 for _, c in st if facing(*c) * way <= 0)
    teeth = 0; k = len(avz); strip = zip_(way); toothF = []
    while nfold(strip) > 0:
        best = None; keep0 = (list(avz), list(cumz), list(LA))
        for q in range(1, len(keep0[0]) - 1):
            A0 = keep0[2]
            if not (float(np.dot(A0[q + 1] - A0[q], A0[q] - A0[q - 1])) < 0 and facing(A0[q - 1], A0[q], A0[q + 1]) * way > 0): continue
            avz = keep0[0][:q] + keep0[0][q + 1:]; cumz = keep0[1][:q] + keep0[1][q + 1:]; LA = keep0[2][:q] + keep0[2][q + 1:]; k = len(avz); st = zip_(way); nf = nfold(st)
            if best is None or nf < best[0]: best = (nf, q, st)
        avz, cumz, LA = keep0; k = len(avz)
        if best is None or best[0] >= nfold(strip): break
        q = best[1]; toothF.append((avz[q - 1], avz[q], avz[q + 1])); teeth += 1; del avz[q]; del cumz[q]; del LA[q]; k = len(avz); strip = best[2]
    for f3 in toothF: bm.faces.new(f3)
    folded = sum(1 for _, c in strip if facing(*c) * way <= 0); nstrip = 0
    for f3, _ in strip:
        if bm.faces.get(f3) is None: bm.faces.new(f3); nstrip += 1
    bm.verts.index_update(); bm.edges.ensure_lookup_table(); bm.faces.ensure_lookup_table()
    onRim = sum(1 for i in range(len(av) - 1) if (e := bm.edges.get((av[i], av[i + 1]))) is not None and len(e.link_faces) == 1)
    welded[ci].update(itsEdgesThatAreThePiecesRimAfter=onRim, rimEdgesNearTheRunAfterTheReducer=newE, ofThoseInTheRunJoined=len(es_), stepsOfThePiecesEdgeDrawnTogether=drawn, pointsOfThePiecesEdgeSetInsideTheHeadsEdge=set_in, trianglesOfTheStrip=nstrip, ofThoseTurnedAgainstHisSurface=folded, teethOfTheHoleTakenAsTheHeadsOwnTriangle=teeth)
    for hid in ch: WNO[hid] = QN[hid].tolist()
bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.normal_update(); bm.faces.ensure_lookup_table(); bm.verts.index_update()
against = 0
for f in bm.faces:
    loc, n, i, d = BVH.find_nearest(f.calc_center_median())
    if n is not None and f.normal.dot(n) < 0: against += 1
if against > len(bm.faces) / 2: bmesh.ops.reverse_faces(bm, faces=bm.faces[:]); bm.normal_update(); against = len(bm.faces) - against
# ---- two charts: the outer face (normal's part along the head's side over BACK) and the back
outer = [f for f in bm.faces if (f.normal.x * SIDE) > BACK]
if arg.get("--splitY", "nan") == "half":       # the height that halves the outer face's area
    zs = sorted((f.calc_center_median().z, f.calc_area()) for f in outer); tot = sum(q for _, q in zs); run = 0.0; SPLIT = zs[-1][0]
    for z_, q in zs:
        run += q
        if run >= tot / 2: SPLIT = z_; break
else: SPLIT = float(arg.get("--splitY", "nan")) / 1000.0
lab = [(2 if (SPLIT == SPLIT and f.calc_center_median().z < SPLIT) else 0) if (f.normal.x * SIDE) > BACK else 1 for f in bm.faces]
nb = [[g.index for e in f.edges for g in e.link_faces if g is not f] for f in bm.faces]
for _ in range(60):
    comp = [-1] * len(lab); groups = []
    for i in range(len(lab)):
        if comp[i] >= 0: continue
        comp[i] = len(groups); g = [i]; st = [i]
        while st:
            x = st.pop()
            for y in nb[x]:
                if comp[y] < 0 and lab[y] == lab[x]: comp[y] = len(groups); g.append(y); st.append(y)
        groups.append(g)
    best = {}
    for gi, g in enumerate(groups):
        if lab[g[0]] not in best or len(g) > len(groups[best[lab[g[0]]]]): best[lab[g[0]]] = gi
    small = [g for gi, g in enumerate(groups) if best[lab[g[0]]] != gi]
    if not small: break
    for g in small:
        cnt = {}
        for x in g:
            for y in nb[x]:
                if comp[y] != comp[x]: cnt[lab[y]] = cnt.get(lab[y], 0) + 1
        if cnt:
            k = max(cnt, key=cnt.get)
            for x in g: lab[x] = k
for _ in range(3):
    for f in bm.faces:
        o = [g.index for e in f.edges for g in e.link_faces if g is not f and lab[g.index] != lab[f.index]]
        if len(o) >= 2 and lab[o[0]] == lab[o[1]]: lab[f.index] = lab[o[0]]
nseam = 0
for e in bm.edges:
    s = len(e.link_faces) == 2 and lab[e.link_faces[0].index] != lab[e.link_faces[1].index]; e.seam = s; nseam += s
for f in bm.faces: f.select = True
low = dict(points=len(bm.verts), triangles=len(bm.faces), edgesOnTheRim=sum(1 for e in bm.edges if e.is_boundary), loopsOfTheRim=len(loops_of(bm)), edgesOfMoreThanTwo=sum(1 for e in bm.edges if len(e.link_faces) > 2),
           eulerNumber=len(bm.verts) - len(bm.edges) + len(bm.faces), trianglesAgainstHisSurface=against, seamEdges=int(nseam), trianglesOfTheOuterChart=lab.count(0), trianglesOfTheBackChart=lab.count(1), trianglesOfTheOuterChartsLowerHalf=lab.count(2))
bm.to_mesh(me); bm.free()
if not me.uv_layers: me.uv_layers.new(name="UVMap")
bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
try: bpy.ops.uv.unwrap(method="MINIMUM_STRETCH", margin=0.004); how = "MINIMUM_STRETCH"
except Exception as ex: print("UNWRAP fell to ANGLE_BASED:", ex); bpy.ops.uv.unwrap(method="ANGLE_BASED", margin=0.004); how = "ANGLE_BASED"
bpy.ops.uv.select_all(action="SELECT"); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode="OBJECT")
nv, nf = len(me.vertices), len(me.polygons)
c = np.zeros(nv * 3, np.float32); me.vertices.foreach_get("co", c); c = c.reshape(-1, 3); t = np.zeros(nf * 3, np.int32); me.loops.foreach_get("vertex_index", t); t = t.reshape(-1, 3)
uv = np.zeros(nf * 6, np.float32); me.uv_layers[0].data.foreach_get("uv", uv); uv = uv.reshape(-1, 3, 2)
wd = np.zeros(nv, np.int32)
if "weld" in me.attributes: me.attributes["weld"].data.foreach_get("value", wd)
wd = wd - 1; wno = np.zeros((nv, 3)); [wno.__setitem__(i, WNO[int(h)]) for i, h in enumerate(wd) if h >= 0]
labA = np.array(lab, np.int8); twins = 0
if int(arg.get("--twin", 0)):   # a triangle turned against his surface under it shows its back to the eye and is not drawn (the head's stuff is one-sided): its twin, the same three points gone round the other way, is added so the eye does not look through there
    tw = []
    for i in range(nf):
        p3 = [Vector(tuple(map(float, c[j]))) for j in t[i]]; loc, n, idx, d = BVH.find_nearest((p3[0] + p3[1] + p3[2]) / 3.0)
        if (n is not None and (p3[1] - p3[0]).cross(p3[2] - p3[0]).dot(n) < 0) or (int(arg["--twin"]) >= 2 and (wd[t[i]] >= 0).any()): tw.append(i)      # --twin 2: every triangle of the weld's strip as well (a coarse tier, whose edge stands off his surface)
    if tw: t = np.r_[t, t[tw][:, ::-1]]; uv = np.r_[uv, uv[tw][:, ::-1]]; labA = np.r_[labA, labA[tw]]; twins = len(tw)
    low["twinsAddedForTrianglesAgainstHisSurface"] = twins; low["trianglesWithTheTwins"] = int(len(t))
said = dict(tool="ear_reduce.py", runsOfTheHeadsEdgeWithNoEdgeOfThePieceNearLeftUnwelded=NORIM, welded=welded, pointsWelded=int((wd >= 0).sum()), splitAtYMm=(round(SPLIT * 1000, 1) if SPLIT == SPLIT else None), his=hi, trianglesFillingTheRimsSmallLoops=filled, edgesOnTheRimBeforeAndAfterEvening=[n0, n1], leastEdgeMm=LEAST * 1000, asked=TARGET, unwrapping=how, low=low)
np.savez(arg["--out"], co=np.c_[c[:, 0], c[:, 2], -c[:, 1]].astype(np.float64) * 1000.0, tri=t, uvc=uv, chart=labA, weld=wd, weldNo=wno, said=json.dumps(said)); print("SAID", json.dumps(said), flush=True)
