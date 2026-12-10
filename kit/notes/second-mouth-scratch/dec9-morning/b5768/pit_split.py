#!/usr/bin/env python3
"""SCRATCH pit_split.py (B5768, trial ps1; a step of a scratch chain between fit_mouth.py and teeth_nodes.py, run only when a trial names it; without it the
chain writes the base's bytes). Film or rough head as fit_mouth.py writes it (--src) and the base's hold still with its record:
 1. the pit px: px of the mouth's piece in the two corner boxes (hold_pit_lum2.py's boxes) under Lum 40 on the base's still;
 2. the piece's triangles are cut into smaller ones where the pit px lie: a triangle of more than --small px is cut n by n (every new point lies on the old
    triangle and takes every attribute and every shape's step by its weights on the triangle's three points, so no point of the old surface moves); a neighbour
    with one cut edge is fanned from its far point to that edge's new points (no edge is left with a point on one side alone); a neighbour with two is cut too;
 3. the points of every triangle that covers a pit px take cf1's colour and the hollow's normal (as the knob cornerFill wrote them at full weight in cf1);
    while a triangle that holds such a point is larger than --amax px and its old triangle is larger than --small px, that old triangle is cut too.
--forecast writes no file: it prints the counts and, by geometry on the still, the px that would take any of the lift."""
import sys, json, argparse, numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, '/tmp/s113/mouth'); import glbio
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--src'); ap.add_argument('--record'); ap.add_argument('--still'); ap.add_argument('--out'); ap.add_argument('--report')
ap.add_argument('--n', type=int, default=8); ap.add_argument('--amax', type=float, default=12.0); ap.add_argument('--small', type=float, default=40.0)
ap.add_argument('--colour', default='9824,5096,6675,65535'); ap.add_argument('--forecast', action='store_true'); ap.add_argument('--nolift', action='store_true'); a = ap.parse_args()   # --nolift: the cut alone, no colour and no normal written
rec = json.load(open(a.record)); J, B = glbio.load(a.src); head = [m for m in J['meshes'] if m['name'] == 'head'][0]; pr = head['primitives'][0]
names = (head.get('extras') or {}).get('targetNames') or []; at = pr['attributes']
P = glbio.acc(J, B, at['POSITION']).astype(np.float64); NR = glbio.acc(J, B, at['NORMAL']).astype(np.float64); UV = glbio.acc(J, B, at['TEXCOORD_0']).astype(np.float64)
COL = glbio.acc(J, B, at['COLOR_0']).astype(np.float64); PART = glbio.acc(J, B, at['_PART']).astype(np.float64); F = glbio.acc(J, B, pr['indices']).reshape(-1, 3).astype(int)
D = np.stack([glbio.acc(J, B, t['POSITION']).astype(np.float64) for t in pr['targets']]); N0 = len(P); T0 = len(F)
FIVE = {'POSITION', 'NORMAL', 'TEXCOORD_0', 'COLOR_0', '_PART'}; assert all(set(t) == {'POSITION'} for t in pr['targets']) and FIVE <= set(at)
EXTRA = {k: glbio.acc(J, B, at[k]).astype(np.float64).reshape(N0, -1) for k in at if k not in FIVE}   # rough carries _FLOW and _FLOWG: a new point takes them by its weights, as every other attribute (film has none: its bytes are as before)
part = PART.reshape(-1).round().astype(int)
M4 = lambda e: np.array(e, float).reshape(4, 4).T; W4 = M4(rec['eyeballsInTheRoom']['eyeball_L']['hangsOnWorld']); shp = (rec.get('face') or {}).get('shapes') or {}
cam = np.array(rec['camera']['placeM'], float); aim = np.array(rec['camera']['aimM'], float); fov = float(rec['camera']['fovDeg']); Wp, Hp = rec['px'] if isinstance(rec.get('px'), list) else rec['pxOfTheStill']
f = aim - cam; f /= np.linalg.norm(f); r = np.cross(f, [0, 1.0, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); tn = np.tan(np.radians(fov) / 2)
wsh = np.array([shp.get(k, 0.0) for k in names])
def project(P_, D_):
    X = P_ + np.tensordot(wsh, D_, 1); X = X @ W4[:3, :3].T + W4[:3, 3]; d = X - cam; z = d @ f
    return np.stack([((d @ r) / z / (tn * Wp / Hp) + 1) / 2 * Wp, (1 - (d @ u) / z / tn) / 2 * Hp], 1), z
def areas(F_, px):
    A_, B_, C_ = px[F_[:, 0]], px[F_[:, 1]], px[F_[:, 2]]; return (B_[:, 0] - A_[:, 0]) * (C_[:, 1] - A_[:, 1]) - (B_[:, 1] - A_[:, 1]) * (C_[:, 0] - A_[:, 0])
px0, z0 = project(P, D); ar0 = areas(F, px0)
key = lambda p: tuple(np.round(p * 1e5).astype(int)); piece = set(key(p) for p in P[part > 0]); skin = np.nonzero(part == 0)[0]; loop = np.array([i for i in skin if key(P[i]) in piece])
ca = loop[np.argmin(P[loop, 0])]; cb = loop[np.argmax(P[loop, 0])]
sk = (part[F] == 0).all(1); mid = px0[loop].mean(0); near = sk & (np.abs(px0[F[:, 0]] - mid).max(1) < 90); sign = 1 if (ar0[near] > 0).sum() > (ar0[near] < 0).sum() else -1
def raster(F_, px, z, rect):
    x0, y0, x1, y1 = rect; w, h = x1 - x0, y1 - y0; zb = np.full((h, w), 1e9); tri = np.full((h, w), -1, int); bw = np.zeros((h, w, 3)); X, Y = np.meshgrid(np.arange(x0, x1) + .5, np.arange(y0, y1) + .5)
    A_, B_, C_ = px[F_[:, 0]], px[F_[:, 1]], px[F_[:, 2]]; ar = areas(F_, px); lo = np.minimum(np.minimum(A_, B_), C_); hi = np.maximum(np.maximum(A_, B_), C_)
    for k in np.nonzero((ar * sign > 1e-12) & (hi[:, 0] >= x0) & (lo[:, 0] <= x1) & (hi[:, 1] >= y0) & (lo[:, 1] <= y1))[0]:
        p, q, s = A_[k], B_[k], C_[k]; w0 = ((q[0] - X) * (s[1] - Y) - (q[1] - Y) * (s[0] - X)) / ar[k]; w1 = ((s[0] - X) * (p[1] - Y) - (s[1] - Y) * (p[0] - X)) / ar[k]; w2 = 1 - w0 - w1
        ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
        if not ins.any(): continue
        zz = 1 / (w0 / z[F_[k, 0]] + w1 / z[F_[k, 1]] + w2 / z[F_[k, 2]]); better = ins & (zz < zb); zb[better] = zz[better]; tri[better] = k
        pw = np.stack([w0 / z[F_[k, 0]], w1 / z[F_[k, 1]], w2 / z[F_[k, 2]]], -1) * zz[..., None]; bw[better] = pw[better]
    return tri, bw
S = np.asarray(Image.open(a.still).convert('RGB')).astype(float) @ np.array([0.2126, 0.7152, 0.0722])
boxes = []
for side, c, dx0, dx1 in (('right', cb, -6, 3), ('left', ca, -3, 6)):
    cx, cy = int(round(px0[c][0])), int(round(px0[c][1])); boxes.append((side, (cx + dx0, cy - 1, cx + dx1 + 1, cy + 5), (cx - 60, cy - 40, cx + 60, cy + 40)))
pit = []   # (side, x, y)
pit_tris = set()
for side, bx, wn in boxes:
    tri, bw = raster(F, px0, z0, bx)
    for j in range(tri.shape[0]):
        for i in range(tri.shape[1]):
            k = tri[j, i]
            if k >= 0 and part[F[k]].max() > 0 and S[bx[1] + j, bx[0] + i] < 40: pit.append((side, bx[0] + i, bx[1] + j)); pit_tris.add(int(k))
edge_tris = {}
for t in range(T0):
    for e in range(3):
        x, y = F[t, e], F[t, (e + 1) % 3]; edge_tris.setdefault((min(x, y), max(x, y)), []).append(t)
rim = set(t for ed, ts in edge_tris.items() if len(ts) == 1 for t in ts)   # triangles with an edge no other triangle shares (the piece's rim on the lip loop): never cut, so no new point lies on an edge the skin's loop runs along
def build(R):
    """the mesh with the triangles of R cut n by n and their one-edge neighbours fanned; returns the new points' recipes, the faces and each face's old triangle"""
    n = a.n; R = set(R)
    while True:
        cut_edges = set()
        for t in R:
            for e in range(3):
                x, y = F[t, e], F[t, (e + 1) % 3]; cut_edges.add((min(x, y), max(x, y)))
        more = set()
        for ed in cut_edges:
            for t in edge_tris[ed]:
                if t not in R and sum(((min(F[t, e], F[t, (e + 1) % 3]), max(F[t, e], F[t, (e + 1) % 3])) in cut_edges) for e in range(3)) >= 2: more.add(t)
        if not more: break
        assert not (more & rim), 'a rim triangle would be cut'
        R |= more
    recipe = []; index = {}   # recipe: (three old points, three weights)
    def vid(k_, pts, wts):
        if k_ not in index: index[k_] = N0 + len(recipe); recipe.append((pts, wts))
        return index[k_]
    def edge_pt(x, y, m):   # the point m/n of the way from x to y
        if m == 0: return x
        if m == n: return y
        if x > y: x, y, m = y, x, n - m
        return vid(('e', x, y, m), (x, y, x), (1 - m / n, m / n, 0.0))
    faces = []; parent = []
    fan = set()
    for ed in cut_edges:
        for t in edge_tris[ed]:
            if t not in R: fan.add(t)
    for t in range(T0):
        A_, B_, C_ = (int(v) for v in F[t])
        if t in R:
            def v(i, j):   # weight i/n on B, j/n on C
                k = n - i - j
                if i == 0 and j == 0: return A_
                if i == n: return B_
                if j == n: return C_
                if j == 0: return edge_pt(A_, B_, i)
                if i == 0: return edge_pt(A_, C_, j)
                if k == 0: return edge_pt(B_, C_, j)
                return vid(('i', t, i, j), (A_, B_, C_), (k / n, i / n, j / n))
            for i in range(n):
                for j in range(n - i):
                    faces.append((v(i, j), v(i + 1, j), v(i, j + 1))); parent.append(t)
                    if i + j <= n - 2: faces.append((v(i + 1, j), v(i + 1, j + 1), v(i, j + 1))); parent.append(t)
        elif t in fan:
            loc = [e for e in range(3) if (min(F[t, e], F[t, (e + 1) % 3]), max(F[t, e], F[t, (e + 1) % 3])) in cut_edges]; assert len(loc) == 1
            e = loc[0]; x, y, o = int(F[t, e]), int(F[t, (e + 1) % 3]), int(F[t, (e + 2) % 3])
            for m in range(n): faces.append((edge_pt(x, y, m), edge_pt(x, y, m + 1), o)); parent.append(t)
        else:
            faces.append((A_, B_, C_)); parent.append(t)
    return R, recipe, np.array(faces, int), np.array(parent, int), len(fan), sum(1 for ed in cut_edges if len(edge_tris[ed]) == 1)
def interp(arr, recipe):   # arr (..., N0, c) -> the new points' rows
    if not recipe: return arr[..., :0, :]
    pts = np.array([q[0] for q in recipe]); w = np.array([q[1] for q in recipe])
    return arr[..., pts[:, 0], :] * w[:, 0, None] + arr[..., pts[:, 1], :] * w[:, 1, None] + arr[..., pts[:, 2], :] * w[:, 2, None]
R = set(t for t in pit_tris if abs(ar0[t]) / 2 > a.small and t not in rim); rounds = 0
while True:
    rounds += 1; R, recipe, F2, parent, n_fan, open_edges = build(R)
    P2 = np.concatenate([P, interp(P, recipe)]); D2 = np.concatenate([D, interp(D, recipe)], 1); px2, z2 = project(P2, D2); ar2 = np.abs(areas(F2, px2)) / 2
    lifted = set()
    for side, bx, wn in boxes:
        tri, bw = raster(F2, px2, z2, bx)
        for (s_, x, y) in pit:
            if s_ == side:
                k = tri[y - bx[1], x - bx[0]]; assert k >= 0; lifted.update(int(v) for v in F2[k])
    lv = np.zeros(len(P2), bool); lv[list(lifted)] = True; inc = lv[F2].any(1)
    more = set(int(t) for t in parent[inc & (ar2 > a.amax)] if abs(ar0[t]) / 2 > a.small and t not in R and t not in rim)
    if not more or rounds >= 10: break
    R |= more
w = lv.astype(float); n_add = len(recipe)
touched = np.unique(parent[np.isin(parent, list(R)) | (np.bincount(parent, minlength=T0)[parent] > 1)])
rep = {'by': 'pit_split.py', 'src': a.src, 'n': a.n, 'amaxPx': a.amax, 'smallPx': a.small, 'rounds': rounds, 'pitPx': {s: sum(1 for q in pit if q[0] == s) for s in ('right', 'left')},
       'pitTriangles': sorted(pit_tris), 'trianglesCut': len(R), 'trianglesFanned': n_fan, 'cutEdgesWithOneTriangle': open_edges, 'rimTriangles': len(rim), 'pointsBefore': N0, 'pointsAdded': n_add, 'trianglesBefore': T0, 'trianglesAfter': len(F2),
       'touchedTrianglesAllOfThePiece': bool((part[F[touched]] > 0).all()), 'touchedTrianglesParts': sorted(set(int(x) for x in part[F[touched]].ravel())),
       'pointsLifted': int(lv.sum()), 'oldPointsLifted': sorted(int(v) for v in lifted if v < N0), 'largestTriangleAtALiftedPointPx': float(ar2[inc].max()), 'trianglesAtLiftedPointsOverAmax': int((ar2[inc] > a.amax).sum())}
# the reckoning on the still: the weight each px would take
for side, bx, wn in boxes:
    tri, bw = raster(F2, px2, z2, wn); ok = tri >= 0; wp = np.zeros(tri.shape); wp[ok] = (bw[ok] * w[F2[tri[ok]]]).sum(-1)
    inb = np.zeros(tri.shape, bool); inb[bx[1] - wn[1]:bx[3] - wn[1], bx[0] - wn[0]:bx[2] - wn[0]] = True
    pm = np.zeros(tri.shape, bool)
    for (s_, x, y) in pit:
        if s_ == side: pm[y - wn[1], x - wn[0]] = True
    rep[side] = {'box': bx, 'pitPxLeastWeight': float(wp[pm].min()) if pm.any() else None, 'pxWeightOver0.15': int((wp > 0.15).sum()), 'ofThemInTheBox': int((inb & (wp > 0.15)).sum()), 'ofThemOutsideTheBox': int((~inb & (wp > 0.15)).sum()),
                 'pxAnyWeight': int((wp > 1e-6).sum()), 'pxAnyWeightOutsideTheBox': int((~inb & (wp > 1e-6)).sum()), 'pxWeightOver0.5OutsideTheBox': int((~inb & (wp > 0.5)).sum())}
if not a.forecast:
    NR2 = np.concatenate([NR, interp(NR, recipe)]); NR2 /= np.maximum(np.linalg.norm(NR2, axis=1), 1e-12)[:, None]; NR2[:N0] = NR
    UV2 = np.concatenate([UV, interp(UV, recipe)]); COL2 = np.concatenate([COL, np.round(interp(COL, recipe))]); PART2 = np.concatenate([PART, np.round(interp(PART, recipe))])
    hol = NR[(part == 5)]; hn = hol[0]
    if not a.nolift:
        COL2[lv] = np.array([float(x) for x in a.colour.split(',')]); NR2[lv] = hn
        rep['colourWritten'] = [int(x) for x in a.colour.split(',')]; rep['normalWritten'] = [float(x) for x in hn]
    rep['oldPointsWithColourChanged'] = int((COL2[:N0] != COL).any(1).sum()); rep['oldPointsWithNormalChanged'] = int((np.abs(NR2[:N0] - NR).max(1) > 1e-7).sum()); rep['oldPointsMoved'] = int((P2[:N0] != P).any(1).sum())
    rw = glbio.Rewriter(J, B); rw.drop_prim(pr); o = {k: dict(J['accessors'][v]) for k, v in at.items()}
    new = {'POSITION': P2, 'NORMAL': NR2, 'TEXCOORD_0': UV2, 'COLOR_0': COL2, '_PART': PART2}; attrs = {}
    for k, v in EXTRA.items(): new[k] = np.concatenate([v, interp(v, recipe)]); rep.setdefault('extraAttributesCarried', []).append(k)
    for k in at:
        norm = bool(o[k].get('normalized')); arr = new[k] / float(np.iinfo(glbio.CT[o[k]['componentType']]).max) if norm else new[k]
        attrs[k] = rw.add(arr, o[k]['type'], o[k]['componentType'], normalized=norm, target=34962, minmax=(k == 'POSITION'))
    pr['attributes'] = attrs; it = 5123 if len(P2) <= 65535 else 5125; pr['indices'] = rw.add(F2.reshape(-1, 1), 'SCALAR', it, target=34963)
    pr['targets'] = [{'POSITION': rw.add_shape(d)} for d in D2]
    mi = head['extras'].get('mouthInside')
    if mi:
        ps = mi.get('pitSplit') or {'by': 'pit_split.py (scratch)', 'pointsAdded': 0, 'trianglesAdded': 0}
        mi['points'] = int(mi['points'] + n_add); mi['triangles'] = int(mi['triangles'] + len(F2) - T0); ps['pointsAdded'] += n_add; ps['trianglesAdded'] += int(len(F2) - T0); mi['pitSplit'] = ps
    rep['bytes'] = int(rw.write(a.out))
print(json.dumps(rep, indent=1)); 
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
