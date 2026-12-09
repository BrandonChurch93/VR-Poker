#!/usr/bin/env python3
"""rest_places_of_narrow_strips_into_the_skin.py: a TRIAL tool (B4673: one trial, rough alone, the picture-right mouth corner
alone); it lands nothing and writes no named file. The REST PLACES of the points of the corner's narrow strips are moved so that
the strips lie in the skin; no normal, no shape's delta, no triangle and no other row is written.

    python3 -B second_builder/rest_places_of_narrow_strips_into_the_skin.py --glb ROUGH.glb --json ROUGH.json
            --out /dev/shm/t/K.rough.glb [--at 38.0,-90.6,16.2] [--within 10] [--thin-mm 1.0] [--most-mm 1.0] [--flat-deg 20]
            [--normal-deg 25] [--normal-weight 0.25] [--stay 0.02] [--report r.json]

THE STRIPS (narrow_strips_shape_at_a_place.py's measure): the skin triangles (the first fit.linings.trianglesThatOwnTexels of the
head draw) whose middle lies within --within mm of --at at rest, narrower than --thin-mm (twice the area over the longest edge),
that carry a point's rest normal over 30 deg off their own flat. THE POINTS THAT MAY MOVE: the points of those strips; every
other point of the head draw that stands at the PLACE of one (within 0.001 mm: a seam's double, a lining's rim point) goes with
it to the same new place, so no gap opens. THE MOVE: the places are moved to make least the sum of (a) over every edge between
two skin triangles of which one holds a point that may move: the square of the fold (the angle between the two flats, in
rad) over --flat-deg; (b) --normal-weight times, over every corner of a strip with a rest normal: the square of the angle
between the strip's flat and that normal over --normal-deg; (c) over every strip: the square of the share of its area lost;
(d) --stay times the square of every move in mm; (e) 50 times the square of a move's length over 0.9 of --most-mm. scipy's
L-BFGS-B from no move; a move longer than --most-mm is then cut to --most-mm. Every shape's deltas stand as they were, so each
shape's place of a moved point moves with its rest place. POSITION's min and max are written anew by glbio.put. THE REPORT:
the strips and their folds before and after by the bar's measure (from a wider neighbour) and from any skin neighbour over all
narrow triangles within; the moves; the wider triangles whose flat turned over 30 deg; and what else in the file differs:
indices, every other accessor's bytes, the json but POSITION's min and max. numpy, scipy, glbio.py (one folder up).
"""
import argparse, copy, hashlib, json, os, sys
import numpy as np
from scipy.optimize import minimize
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import glbio
ap = argparse.ArgumentParser()
for k in ('glb', 'json', 'out'): ap.add_argument('--' + k, required=True)
ap.add_argument('--at', default='38.0,-90.6,16.2'); ap.add_argument('--within', type=float, default=10.0); ap.add_argument('--thin-mm', type=float, default=1.0); ap.add_argument('--most-mm', type=float, default=1.0); ap.add_argument('--flat-deg', type=float, default=20.0); ap.add_argument('--normal-deg', type=float, default=25.0); ap.add_argument('--normal-weight', type=float, default=0.25); ap.add_argument('--stay', type=float, default=0.02); ap.add_argument('--report', default=''); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); at = np.array(a.at.split(','), float); assert '/dev/shm/' in os.path.abspath(a.out) or os.path.abspath(a.out).startswith('/tmp/'), 'a trial file is written outside the tree'
tj = json.load(open(a.json)); assert tj['sha256'] == sha(a.glb), '--json is not of --glb'; n = tj['fit']['linings']['trianglesThatOwnTexels']
J, B = glbio.load(a.glb); J0 = copy.deepcopy(J); B0 = bytes(B); B = bytearray(B); mi, pr = glbio.mesh(J, B, 'head'); ip = pr['attributes']['POSITION']
P = np.asarray(glbio.acc(J, B, ip)).astype(np.float64); N = np.asarray(glbio.acc(J, B, pr['attributes']['NORMAL'])).astype(np.float64); I = np.asarray(glbio.acc(J, B, pr['indices'])).astype(int).reshape(-1, 3); T = I[:n]; Pm = P * 1000
_, pl = np.unique(np.round(P / 1e-6).astype(np.int64), axis=0, return_inverse=True); pl = pl.reshape(-1); first = np.zeros(pl.max() + 1, int); first[pl[::-1]] = np.arange(len(pl))[::-1]; Q0 = Pm[first]; TP = pl[T]


def shape(Q, tris):
    A = Q[tris[:, 0]]; Fa = np.cross(Q[tris[:, 1]] - A, Q[tris[:, 2]] - A); ln = np.linalg.norm(Fa, axis=1); L = np.stack([np.linalg.norm(Q[tris[:, k]] - Q[tris[:, (k + 1) % 3]], axis=1) for k in range(3)], 1).max(1)
    return Fa / np.maximum(ln, 1e-20)[:, None], ln / 2, ln / np.maximum(L, 1e-20)


ang = lambda u, v: np.arctan2(np.linalg.norm(np.cross(u, v), axis=-1), (u * v).sum(-1))
lnN = np.linalg.norm(N[T], axis=2); Nu = N[T] / np.maximum(lnN, 1e-20)[:, :, None]; mid0 = Pm[T].mean(1); near = np.linalg.norm(mid0 - at, axis=1) <= a.within; cand = np.nonzero(np.linalg.norm(mid0 - at, axis=1) <= a.within + 15)[0]


def strips_of(Q):
    F, area, width = shape(Q, TP); off = np.degrees(ang(Nu, F[:, None, :])); off[lnN < 0.5] = 0.0
    return F, area, width, width < a.thin_mm, (width < a.thin_mm) & (off.max(1) > 30)


F0, area0, width0, narrow0, strip0 = strips_of(Q0); st = np.nonzero(near & strip0)[0]; mov = np.unique(TP[st]); assert len(st), 'no strip there'
by = {}
for t in cand:
    for k in range(3):
        e = tuple(sorted((int(TP[t, k]), int(TP[t, (k + 1) % 3]))))
        if e[0] != e[1]: by.setdefault(e, []).append(int(t))
pairs_all = sorted({(x, y) for ts in by.values() for x in ts for y in ts if x < y}); pairs_all = np.array(pairs_all, int); holds = np.isin(TP, mov).any(1); pe = pairs_all[holds[pairs_all].any(1)]; ring = np.unique(pe)
loc = {int(p): i for i, p in enumerate(mov)}; f0 = np.radians(a.flat_deg); n0 = np.radians(a.normal_deg); cor = lnN[st] >= 0.5


def energy(x):
    D = x.reshape(-1, 3); Q = Q0.copy(); Q[mov] += D; F, area, _ = shape(Q, TP[ring]); Fr = dict(zip(ring.tolist(), range(len(ring)))); i0 = np.array([Fr[t] for t in pe[:, 0]]); i1 = np.array([Fr[t] for t in pe[:, 1]])
    fold = np.maximum(ang(F[i0], F[i1]) - f0, 0) ** 2; Fs = F[[Fr[t] for t in st.tolist()]]; an = np.maximum(ang(Nu[st], Fs[:, None, :]) - n0, 0) ** 2 * cor
    lost = np.maximum(1 - area[[Fr[t] for t in st.tolist()]] / np.maximum(area0[st], 1e-9), 0) ** 2; d = np.linalg.norm(D, axis=1)
    return float(fold.sum() + a.normal_weight * an.sum() + lost.sum() + a.stay * (d ** 2).sum() + 50 * (np.maximum(d - 0.9 * a.most_mm, 0) ** 2).sum())


r = minimize(energy, np.zeros(len(mov) * 3), method='L-BFGS-B', options=dict(maxiter=400, maxfun=200000, eps=1e-5)); D = r.x.reshape(-1, 3); d = np.linalg.norm(D, axis=1); D = D * np.minimum(1.0, a.most_mm / np.maximum(d, 1e-12))[:, None]
Q1 = Q0.copy(); Q1[mov] += D; movedPlace = np.zeros(len(Q0), bool); movedPlace[mov] = np.linalg.norm(D, axis=1) > 1e-6; rows = np.nonzero(movedPlace[pl])[0]; new = Pm.copy(); new[rows] = Pm[rows] + (Q1 - Q0)[pl[rows]]
Pn = (new / 1000).astype(np.float32); glbio.put(J, B, ip, Pn); glbio.save(a.out, J, B)
J2, B2 = glbio.load(a.out); mi2, pr2 = glbio.mesh(J2, B2, 'head'); P2 = np.asarray(glbio.acc(J2, B2, pr2['attributes']['POSITION'])).astype(np.float64); Q2 = (P2 * 1000)[first]; mvRows = np.linalg.norm(P2 * 1000 - Pm, axis=1); F1, area1, width1, narrow1, strip1 = strips_of(Q2)
nb = {}
for x, y in pairs_all.tolist(): nb.setdefault(x, []).append(y); nb.setdefault(y, []).append(x)


def read(F, narrow, strip):
    s = np.nonzero(near & strip)[0]; fw = []; none = 0
    for t in s:
        w = [y for y in nb.get(int(t), ()) if not narrow[y]]
        if not w: none += 1; continue
        fw.append(float(np.degrees(ang(F[w], F[t]).max())))
    fw = np.array(fw); nr = np.nonzero(near & narrow)[0]; fa = np.array([float(np.degrees(ang(F[nb[int(t)]], F[t]).max())) for t in nr if nb.get(int(t))])
    return dict(narrowTriangles=int(len(nr)), stripsWithANormalOff=int(len(s)), stripsFoldFromAWiderNeighbour=dict(over30=int((fw > 30).sum()), over60=int((fw > 60).sum()), over90=int((fw > 90).sum()), withNoWiderNeighbour=none, greatestDeg=round(float(fw.max()), 1) if len(fw) else None),
                narrowTrianglesFoldFromAnySkinNeighbour=dict(over30=int((fa > 30).sum()), over60=int((fa > 60).sum()), over90=int((fa > 90).sum()), greatestDeg=round(float(fa.max()), 1) if len(fa) else None))


turn = np.degrees(ang(F0[ring], F1[ring])); wide = ~narrow0[ring]; other = 0
for i, (x, y) in enumerate(zip(J0['accessors'], J2['accessors'])):
    if i == ip: continue
    if x != y or not np.array_equal(np.asarray(glbio.acc(J0, B0, i)), np.asarray(glbio.acc(J2, B2, i))): other += 1
ja = copy.deepcopy(J0); jb = copy.deepcopy(J2)
for j in (ja, jb):
    j['accessors'][ip].pop('min', None); j['accessors'][ip].pop('max', None)
    for b in j.get('buffers', []): b.pop('byteLength', None)
skinPts = np.unique(T); mv = mvRows[mvRows > 1e-6]
rep = dict(tool='pipeline/heads/donnie/tripo/second_builder/rest_places_of_narrow_strips_into_the_skin.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), landed=False, of=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=os.path.getsize(a.glb)), out=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)),
           atMm=at.tolist(), withinMm=a.within, thinMm=a.thin_mm, mostMm=a.most_mm, flatDeg=a.flat_deg, normalDeg=a.normal_deg, normalWeight=a.normal_weight, stay=a.stay, fit=dict(sumBefore=round(energy(np.zeros(len(mov) * 3)), 4), sumAfter=round(float(r.fun), 4), steps=int(r.nit), ended=str(r.message)),
           stripsTaken=int(len(st)), placesThatMayMove=int(len(mov)), placesMoved=int(movedPlace.sum()), pointsMoved=int(len(mv)), ofThemNotSkin=int((~np.isin(np.nonzero(mvRows > 1e-6)[0], skinPts)).sum()), pointsMovedOutsideTheStripsPlaces=int((mvRows[~np.isin(pl, mov)] > 1e-6).sum()),
           moveMm=dict(median=round(float(np.median(mv)), 3), greatest=round(float(mv.max()), 3), over1=int((mv > 1.0).sum()), overHalf=int((mv > 0.5).sum())) if len(mv) else None, before=read(F0, narrow0, strip0), after=read(F1, narrow1, strip1),
           widerTrianglesHoldingAMovedPlace=dict(triangles=int(wide.sum()), flatTurnedOver30Deg=int((turn[wide] > 30).sum()), greatestTurnDeg=round(float(turn[wide].max()), 1) if wide.any() else None), stripsAreaMm2=dict(before=round(float(area0[st].sum()), 2), after=round(float(area1[st].sum()), 2)),
           whatElseDiffers=dict(indicesEqual=bool(np.array_equal(np.asarray(glbio.acc(J0, B0, pr['indices'])), np.asarray(glbio.acc(J2, B2, pr2['indices'])))), otherAccessorsThatDiffer=other, jsonEqualButPositionsMinMax=bool(ja == jb), trianglesAdded=0, trianglesTakenOut=0, normalsWritten=0, shapeRowsWritten=0), movedRows=np.nonzero(mvRows > 1e-6)[0].tolist(), strips=st.tolist())
if a.report: json.dump(rep, open(a.report, 'w'), indent=1, allow_nan=False)
print({k: rep[k] for k in ('fit', 'stripsTaken', 'placesThatMayMove', 'placesMoved', 'pointsMoved', 'ofThemNotSkin', 'pointsMovedOutsideTheStripsPlaces', 'moveMm')}); print('before', rep['before']); print('after', rep['after']); print(rep['widerTrianglesHoldingAMovedPlace'], rep['stripsAreaMm2'], rep['whatElseDiffers'], rep['out']['sha256'][:8], rep['out']['bytes'])
