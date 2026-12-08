#!/usr/bin/env python3
"""unturn.py: in named shapes the skin's moves are evened out where the skin TURNS OVER at given faces, until no triangle of the box is turned (numpy, scipy).

    python3 unturn.py --glb HEAD.glb --faces '[{"jawOpen":0.678},{"viseme_aa":1,"jawOpen":0.749}]' [--rings 2] [--lam 0.5] [--sweeps 5]
                      [--max-rounds 400] [--mend-box x0,x1,y0,y1,z0,z1] [--out OUT.glb] [--report R.json]

The row of shapes.test.mjs (B1731 (6)): a skin triangle (hair, _PART 6, left out) of the chin and the fold under the lower lip (its middle at
rest within 60 mm of x 0, between 180 and 75 mm under the head's origin, in front of 40 mm behind it) is TURNED OVER in a face when its own
normal in the face points more than 90 degrees away from its normal at rest. This tool reads that same count and mends it like this:
  * points that stand at one place at rest (within 0.001 mm) are taken as one (the skin is whole only while they move as one), and each
    such group's move in a shape is the mean of its points' moves;
  * round by round: the groups of every turned triangle of the box at any of the faces, and the groups within --rings sides of them, are
    added to the region of every shape that face holds; then in each such shape, --sweeps times, each group of the region takes
    (1 - lam) of its own move and lam of the mean of its side-neighbours' moves (the skin's own sides, hair left out); with --sweeps 0 this evening-out is
    carried to its end at once: each group of the region stands at the mean of its neighbours, the region's border held;
  * with --mend-box only the turned triangles whose middle at rest stands in that smaller box are mended; the report still counts the row's whole box;
  * it stops when no triangle of the box (or of the mended box) is turned at any face, or after --max-rounds, and says which.
  * with --mm R the evening-out goes by millimetres instead of sides: round by round, in each shape of a face with turned triangles, every
    skin point within R mm (at rest) of a turned triangle's point takes b of the mean of the moves of the points within 2.5 sigma of it that
    face the same way (weights exp(-d2 / 2 sigma2), sigma = --sigma-mm or R / 2.5) and (1 - b) of its own, b falling smoothly from 1 at
    the turned points to 0 at R mm; points at one place are then set to their group's mean.
Nothing else is written: no point at rest, no normal, no colour, no triangle, no other shape, no other draw. A shape's move is only ever
replaced by a mean of moves the shape already holds, so no point of it moves further than the shape's most before.
The report says, by face: turned triangles in the box and on the whole skin before and after, with their area at rest; by shape: the groups
and points of the region, the most a point's move changed, the shape's most move before and after.
What it does not read: how the mended place looks. That takes the pair from the seat.
"""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit
import scipy.sparse as sp, scipy.sparse.linalg as spl
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--faces', default='[{"jawOpen":0.678},{"viseme_aa":1,"jawOpen":0.749}]')
ap.add_argument('--rings', type=int, default=2); ap.add_argument('--lam', type=float, default=0.5); ap.add_argument('--sweeps', type=int, default=5); ap.add_argument('--max-rounds', type=int, default=400)
ap.add_argument('--mm', type=float, default=0, help='over 0: the evening-out goes by millimetres at rest, not by sides (see above)'); ap.add_argument('--sigma-mm', type=float, default=0)
ap.add_argument('--mend-box', help='x0,x1,y0,y1,z0,z1 in mm at rest in the head\'s frame: only turned triangles whose middle stands in it are mended (the count is always of the row\'s whole box)')
ap.add_argument('--out'); ap.add_argument('--report'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); faces = json.loads(a.faces)
J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); P = np.asarray(m['P'], np.float64); T = np.asarray(m['T']); names = list(m['names']); S0 = np.asarray(m['S'], np.float64); S = S0.copy()
tr = np.array(next(n for n in J['nodes'] if 'mesh' in n and J['meshes'][n['mesh']]['name'] == 'head').get('translation') or [0, 0, 0], float)
part = np.asarray(m['part']).reshape(-1).round().astype(int) if m.get('part') is not None else np.zeros(len(P), int)
skinT = (part[T] != 6).all(1); Ts = T[skinT]; mid = (P[Ts].mean(1) + tr) * 1000
box = (np.abs(mid[:, 0]) <= 60) & (mid[:, 1] >= -180) & (mid[:, 1] < -75) & (mid[:, 2] > -40)
nrm = lambda X: np.cross(X[Ts[:, 1]] - X[Ts[:, 0]], X[Ts[:, 2]] - X[Ts[:, 0]]); n0 = nrm(P); area = np.linalg.norm(n0, axis=1) / 2 * 1e6
def turned(Sx, face):
    Q = P.copy()
    for k, w in face.items(): Q += w * Sx[names.index(k)]
    return (n0 * nrm(Q)).sum(1) < 0
_, grp = np.unique(np.round(P * 1e6).astype(np.int64), axis=0, return_inverse=True); grp = grp.reshape(-1); G = int(grp.max()) + 1; cnt = np.bincount(grp, minlength=G).astype(float)
gt = grp[Ts]; e = np.concatenate([gt[:, [0, 1]], gt[:, [1, 2]], gt[:, [2, 0]]]); e = e[e[:, 0] != e[:, 1]]; e = np.unique(np.concatenate([e, e[:, ::-1]]), axis=0)
deg = np.bincount(e[:, 0], minlength=G).astype(float)
def grow(mask, rings):
    for _ in range(rings): mask = mask.copy(); mask[e[mask[e[:, 0]], 1]] = True
    return mask
gmean = lambda d: np.stack([np.bincount(grp, d[:, c], minlength=G) for c in range(3)], 1) / cnt[:, None]
count = lambda Sx: [dict(face=f, turnedInTheBox=int((turned(Sx, f) & box).sum()), areaAtRestMm2=round(float(area[turned(Sx, f) & box].sum()), 1), turnedOnTheWholeSkin=int(turned(Sx, f).sum())) for f in faces]
mb = [float(v) for v in a.mend_box.split(',')] if a.mend_box else None
mend = box & ((mid[:, 0] >= mb[0]) & (mid[:, 0] <= mb[1]) & (mid[:, 1] >= mb[2]) & (mid[:, 1] <= mb[3]) & (mid[:, 2] >= mb[4]) & (mid[:, 2] <= mb[5]) if mb else True)
before = count(S0); used = sorted({k for f in faces for k in f}); reg = {k: np.zeros(G, bool) for k in used}; rounds = 0
while rounds < a.max_rounds:
    any_turned = False
    for f in faces:
        t = turned(S, f) & mend
        if t.any():
            any_turned = True; g = np.zeros(G, bool); g[np.unique(gt[t])] = True; g = grow(g, a.rings)
            for k in f: reg[k] |= g
    if not any_turned: break
    rounds += 1
    for k in used:
        r = reg[k]
        if not r.any(): continue
        si = names.index(k); d = gmean(S[si])
        if a.sweeps > 0:
            for _ in range(a.sweeps):
                nb = np.stack([np.bincount(e[:, 0], d[e[:, 1], c], minlength=G) for c in range(3)], 1) / np.maximum(deg, 1)[:, None]
                d[r] = (1 - a.lam) * d[r] + a.lam * nb[r]
        else:                                                    # --sweeps 0: the evening-out is carried to its end at once (each group of the region = the mean of its neighbours, the region's border held)
            ri = np.nonzero(r)[0]; loc = -np.ones(G, np.int64); loc[ri] = np.arange(len(ri)); ee = e[r[e[:, 0]]]; inn = r[ee[:, 1]]
            A = sp.coo_matrix((np.concatenate([deg[ri], -np.ones(int(inn.sum()))]), (np.concatenate([np.arange(len(ri)), loc[ee[inn, 0]]]), np.concatenate([np.arange(len(ri)), loc[ee[inn, 1]]]))), shape=(len(ri), len(ri))).tocsc()
            rhs = np.stack([np.bincount(loc[ee[~inn, 0]], d[ee[~inn, 1], c], minlength=len(ri)) for c in range(3)], 1); d[ri] = np.stack([spl.spsolve(A, rhs[:, c]) for c in range(3)], 1)
        pts = r[grp]; S[si][pts] = d[grp[pts]]
if a.mm > 0:                                                     # by millimetres: the mesh's sides are of very unlike lengths where the skin turns (slivers), so rings of sides do not reach across the fold
    from scipy.spatial import cKDTree
    S = S0.copy(); reg = {k: np.zeros(G, bool) for k in used}; rounds = 0; sg = (a.sigma_mm or a.mm / 2.5) / 1000; R = a.mm / 1000
    vn = np.zeros_like(P); [np.add.at(vn, Ts[:, c], n0) for c in range(3)]; vn /= np.linalg.norm(vn, axis=1, keepdims=True) + 1e-30      # each point's own normal at rest from the skin's triangles (area-weighted)
    skinP = np.zeros(len(P), bool); skinP[np.unique(Ts)] = True; tree = cKDTree(P[skinP]); idx = np.nonzero(skinP)[0]
    while rounds < a.max_rounds:
        hit = {k: np.zeros(len(P), bool) for k in used}; any_turned = False
        for f in faces:
            t = turned(S, f) & mend
            if t.any():
                any_turned = True
                for k in f: hit[k][np.unique(Ts[t])] = True
        if not any_turned: break
        rounds += 1
        for k in used:
            if not hit[k].any(): continue
            si = names.index(k); src = np.nonzero(hit[k])[0]; dist, _ = cKDTree(P[src]).query(P[skinP], distance_upper_bound=R); inr = np.isfinite(dist); pts = idx[inr]
            b = 1 - dist[inr] / R; b = b * b * (3 - 2 * b)                              # 1 at the turned triangles' points, 0 at --mm from them
            d = S[si]; new = d[pts].copy()
            for j, (p, nbs) in enumerate(zip(pts, tree.query_ball_point(P[pts], 2.5 * sg))):
                q = idx[nbs]; q = q[(vn[q] @ vn[p]) > 0]                                # only points that face the same way (the other wall of a thin fold is left out)
                w = np.exp(-((P[q] - P[p]) ** 2).sum(1) / (2 * sg * sg)); new[j] = (w[:, None] * d[q]).sum(0) / w.sum()
            d[pts] = (1 - b)[:, None] * d[pts] + b[:, None] * new; gm = gmean(d); wl = cnt[grp[pts]] > 1; d[pts[wl]] = gm[grp[pts[wl]]]; reg[k][grp[pts]] = True
after = count(S); shapes = {}
for k in used:
    si = names.index(k); ch = np.linalg.norm(S[si] - S0[si], axis=1)
    shapes[k] = dict(groupsOfTheRegion=int(reg[k].sum()), pointsOfTheRegion=int(reg[k][grp].sum()), pointsWhoseMoveChangedOver0_05mm=int((ch > 5e-5).sum()), mostAPointsMoveChangedMm=round(float(ch.max()) * 1000, 3),
                     shapesMostMoveMm=dict(before=round(float(np.linalg.norm(S0[si], axis=1).max()) * 1000, 3), after=round(float(np.linalg.norm(S[si], axis=1).max()) * 1000, 3)))
    if reg[k].any():
        pr = (P[reg[k][grp]] + tr) * 1000; shapes[k]['regionsBoxAtRestMm'] = [pr.min(0).round(1).tolist(), pr.max(0).round(1).tolist()]
out = dict(tool='pipeline/heads/donnie/tripo/unturn.py', read=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=os.path.getsize(a.glb)), rings=a.rings, lam=a.lam, sweeps=a.sweeps, rounds=rounds,
           mendBoxMm=mb, turnedInTheMendBox=dict(before=[int((turned(S0, f) & mend).sum()) for f in faces], after=[int((turned(S, f) & mend).sum()) for f in faces]),
           stopped='no triangle of the mended box is turned at any face' if not any((turned(S, f) & mend).any() for f in faces) else 'the rounds ran out with triangles still turned', before=before, after=after, shapes=shapes)
if a.out:
    m2 = dict(m); m2['S'] = S.astype(np.asarray(m['S']).dtype); J2, B2 = glbedit.replace(J, B, 'head', m2); glbedit.save(a.out, J2, B2)
    J3, B3 = glbedit.load(a.out); m3 = glbedit.read(J3, B3, 'head'); S3 = np.asarray(m3['S'], np.float64); other = [i for i, n in enumerate(names) if n not in used]
    out['wrote'] = dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)); out['readBack'] = count(S3)
    out['mostAnyOtherShapeChanged'] = float(np.abs(S3[other] - S0[other]).max()) if other else 0.0; out['pointsAtRestMovedMost'] = float(np.abs(np.asarray(m3['P'], np.float64) - P).max())
    out['trianglesSame'] = bool(np.array_equal(np.asarray(m3['T']), T)); out['normalsSame'] = bool(np.array_equal(np.asarray(m3['N']), np.asarray(m['N'])))
if a.report: json.dump(out, open(a.report, 'w'), indent=1)
print(json.dumps(out))
