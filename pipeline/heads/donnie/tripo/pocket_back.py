#!/usr/bin/env python3
"""pocket_back.py: the skin's mouth pocket behind the lower lip kept behind the outer skin at the widest speech, by the least move (numpy).

    python3 pocket_back.py --glb IN.glb --out OUT.glb [--margin 2.0] [--box -60,60,-135,-96] [--report r.json]

WHY (B2072 (b)): on film at the page's widest speech the outer skin under the lower lip goes back by 27 to 49 mm in jawOpen and viseme_aa
together, the pocket behind it by 11 to 27 mm, so the pocket's floor stands in front of the skin and is drawn there (slit_cause.py,
pocket_through.py). This changes only jawOpen's and viseme_aa's moves along z of points of the pocket; no point at rest, no triangle, no
normal, no other shape and no point of the outer skin is changed.
THE POCKET's points: skin points (draw head; on a file with _PART only part 0) that at rest lie in the box and have a forward-facing skin
triangle straight in front (+z) that does not hold them. THE OUTER SKIN: the skin's triangles with no pocket point that face forward at rest (their normal's z over 0).
THE MOVE, at a pose: a pocket point with no outer-skin triangle straight in front is sent straight back to --margin mm behind the nearest
outer-skin triangle straight behind it when that lies within --reach mm (a point with none within reach stands in the mouth's opening and is left); one with an outer-skin triangle nearer than --margin in front is sent back to --margin behind it.
Points that share a place at rest take the greatest of their moves. Order: jawOpen at its share 0.749 alone (the move divided by 0.749
goes into jawOpen); then viseme_aa 1 alone and viseme_aa 1 with jawOpen 0.749 (the greater of the two goes into viseme_aa).
It prints the counts before and after by pocket_through.py's own reading and how far the two shapes changed.
"""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit, pocket_through as pt

ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out', default=''); ap.add_argument('--margin', type=float, default=2.0); ap.add_argument('--box', default='-60,60,-135,-96'); ap.add_argument('--reach', type=float, default=30.0); ap.add_argument('--report', default=''); a = ap.parse_args()
for p in (a.glb, a.out): assert '/references/' not in os.path.abspath(p)
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); JO = 0.749
J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); names = list(m['names']); T = np.asarray(m['T']).reshape(-1, 3).astype(np.int64); S0 = np.asarray(m['S'], np.float64); S = S0.copy()
tr = np.array(next(n for n in J['nodes'] if 'mesh' in n and J['meshes'][n['mesh']]['name'] == 'head').get('translation') or [0, 0, 0], float); P = (np.asarray(m['P'], np.float64) + tr) * 1000
part = np.asarray(m['part']).reshape(-1).round().astype(int) if m.get('part') is not None else np.zeros(len(P), int); Ts = T[(part[T] == 0).all(1)]
x0, x1, y0, y1 = [float(v) for v in a.box.split(',')]; cand = np.intersect1d(np.nonzero((P[:, 0] >= x0) & (P[:, 0] <= x1) & (P[:, 1] >= y0) & (P[:, 1] <= y1))[0], np.unique(Ts))
K = cand[np.isfinite(pt.forward_hits(P, Ts, cand, 1))]; isK = np.zeros(len(P), bool); isK[K] = True; To = Ts[~isK[Ts].any(1)]; To = To[np.cross(P[To[:, 1]] - P[To[:, 0]], P[To[:, 2]] - P[To[:, 0]])[:, 2] > 0]
_, grp = np.unique(np.round(P * 1e3).astype(np.int64), axis=0, return_inverse=True); grp = grp.reshape(-1); ji, ai = names.index('jawOpen'), names.index('viseme_aa')


def all_hits(Q, pts):
    """for each point: (least distance to an outer-skin triangle straight in front, least distance to one straight behind); inf when none. Every outer-skin triangle counts, whichever way it has turned at the pose."""
    A, Bb, C = Q[To[:, 0]], Q[To[:, 1]], Q[To[:, 2]]; lox = np.minimum(np.minimum(A[:, 0], Bb[:, 0]), C[:, 0]); hix = np.maximum(np.maximum(A[:, 0], Bb[:, 0]), C[:, 0]); loy = np.minimum(np.minimum(A[:, 1], Bb[:, 1]), C[:, 1]); hiy = np.maximum(np.maximum(A[:, 1], Bb[:, 1]), C[:, 1])
    fr = np.full(len(pts), np.inf); bk = np.full(len(pts), np.inf)
    for k, i in enumerate(pts):
        x, y, z = Q[i]; c = np.nonzero((lox <= x) & (hix >= x) & (loy <= y) & (hiy >= y))[0]
        if not len(c): continue
        p, q, d = A[c], Bb[c], C[c]; den = (q[:, 1] - d[:, 1]) * (p[:, 0] - d[:, 0]) + (d[:, 0] - q[:, 0]) * (p[:, 1] - d[:, 1]); ok = np.abs(den) > 1e-12; den = np.where(ok, den, 1)
        w0 = ((q[:, 1] - d[:, 1]) * (x - d[:, 0]) + (d[:, 0] - q[:, 0]) * (y - d[:, 1])) / den; w1 = ((d[:, 1] - p[:, 1]) * (x - d[:, 0]) + (p[:, 0] - d[:, 0]) * (y - d[:, 1])) / den; w2 = 1 - w0 - w1
        t = w0 * p[:, 2] + w1 * q[:, 2] + w2 * d[:, 2] - z; hit = ok & (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
        if (hit & (t > 0)).any(): fr[k] = t[hit & (t > 0)].min()
        if (hit & (t <= 0)).any(): bk[k] = (-t[hit & (t <= 0)]).min()
    return fr, bk


def need(Sx, face):
    """mm each pocket point has to go straight back at the face (0 where it stands --margin or more behind the outer skin)"""
    Q = P.copy()
    for n, w in face.items(): Q += w * Sx[names.index(n)] * 1000
    fr, bk = all_hits(Q, K); s = np.where(np.isfinite(fr), np.maximum(a.margin - fr, 0), np.where(np.isfinite(bk) & (bk <= a.reach), bk + a.margin, 0)); g = np.zeros(int(grp.max()) + 1); np.maximum.at(g, grp[K], s); return g[grp[K]]


sj = need(S, {'jawOpen': JO}); S[ji][K, 2] -= sj / JO / 1000
sa = np.maximum(need(S, {'viseme_aa': 1}), need(S, {'viseme_aa': 1, 'jawOpen': JO})); S[ai][K, 2] -= sa / 1000
left = [float(need(S, f).max()) for f in ({'jawOpen': JO}, {'viseme_aa': 1}, {'viseme_aa': 1, 'jawOpen': JO}, {'jawOpen': 0.678})]
shapes = {}
for n, si, s in (('jawOpen', ji, sj / JO), ('viseme_aa', ai, sa)):
    ch = np.linalg.norm(S[si] - S0[si], axis=1) * 1000
    shapes[n] = dict(pointsWhoseMoveChanged=int((ch > 0).sum()), mostAPointsMoveChangedMm=round(float(ch.max()), 3), middleOfTheChangedMm=round(float(np.median(ch[ch > 0])), 3) if (ch > 0).any() else None,
                     shapesMostMoveMm=dict(before=round(float(np.linalg.norm(S0[si], axis=1).max()) * 1000, 3), after=round(float(np.linalg.norm(S[si], axis=1).max()) * 1000, 3)),
                     changedPointsBoxAtRestMm=[[round(float(v), 1) for v in P[ch > 0].min(0)], [round(float(v), 1) for v in P[ch > 0].max(0)]] if (ch > 0).any() else None)
out = dict(tool='pipeline/heads/donnie/tripo/pocket_back.py', read=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=os.path.getsize(a.glb)), marginMm=a.margin, reachMm=a.reach, boxMm=[x0, x1, y0, y1], pocketPoints=int(len(K)), outerSkinTriangles=int(len(To)),
           mostStillOwedAfterMm=dict(zip(['jawOpen 0.749', 'viseme_aa 1', 'viseme_aa 1 with jawOpen 0.749', 'jawOpen 0.678'], [round(v, 3) for v in left])), shapes=shapes)
if a.out:
    m2 = dict(m); m2['S'] = S.astype(np.asarray(m['S']).dtype); J2, B2 = glbedit.replace(J, B, 'head', m2); glbedit.save(a.out, J2, B2)
    J3, B3 = glbedit.load(a.out); m3 = glbedit.read(J3, B3, 'head'); S3 = np.asarray(m3['S'], np.float64); other = [i for i, n in enumerate(names) if n not in ('jawOpen', 'viseme_aa')]
    out['wrote'] = dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)); out['mostAnyOtherShapeChanged'] = float(np.abs(S3[other] - S0[other]).max())
    out['mostXOrYOfTheTwoShapesChanged'] = float(np.abs(S3[[ji, ai]][:, :, :2] - S0[[ji, ai]][:, :, :2]).max()); out['pointsAtRestMovedMost'] = float(np.abs(np.asarray(m3['P'], np.float64) - np.asarray(m['P'], np.float64)).max())
    out['trianglesSame'] = bool(np.array_equal(np.asarray(m3['T']), np.asarray(m['T']))); out['normalsSame'] = bool(np.array_equal(np.asarray(m3['N']), np.asarray(m['N'])))
    out['pocketThroughBefore'] = [{k: v for k, v in r.items() if k != 'points'} for r in pt.read(a.glb, [{'jawOpen': 0.678}, {'viseme_aa': 1, 'jawOpen': JO}], [-60, 60, -130, -112])]
    out['pocketThroughAfter'] = [{k: v for k, v in r.items() if k != 'points'} for r in pt.read(a.out, [{'jawOpen': 0.678}, {'viseme_aa': 1, 'jawOpen': JO}], [-60, 60, -130, -112])]
if a.report: json.dump(out, open(a.report, 'w'), indent=1)
print(json.dumps(out, indent=1))
