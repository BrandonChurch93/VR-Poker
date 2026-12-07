#!/usr/bin/env python3
"""rows_back.py: the points of named triangle rows of the head draw kept behind the outer skin at given mixes, by jawOpen's move along z alone (numpy).

    python3 rows_back.py --glb IN.glb --rows 18352,18674,23722 --mixes '{"laughPeak":{...},"jawOpen1":{"jawOpen":1}}' [--margin 2.0] [--reach 30]
                         [--out OUT.glb] [--report r.json]          (IN.json beside IN.glb, or --json)

WHY (B2445 (3)): rows of the pocket behind the lower lip that the file draws from the front (turn_out.py's doubled rows, and linings) lie
under the chin's skin at rest and come in front of it as the jaw opens, so the page draws them over the skin at the laugh
(doubled_rows_cover.py reads it). This sends back only those rows' points, and only in jawOpen.
THE POINTS: the points of --rows and every point of the draw that stands at one of their places at rest (within 0.001 mm; the doubles' made points are such).
With --box x0,x1,y0,y1,z0,z1 (mm at rest) instead of --rows: every point of the draw in the box (of any row, linings too) that at rest has,
straight in front of it along z and between --least-under and --under mm away, a forward-facing triangle that owns texels and holds no
point at its place; and the points at their places. With --box a point's margin is --margin or its own distance under the skin at rest, the lesser.
THE OUTER SKIN: the draw's triangles that own texels (rows under fit.linings.trianglesThatOwnTexels of the json), that hold none of THE
POINTS, whose normal at the mix has z over 0 (it faces the head's own forward).
THE NEED of a point at a mix, straight along the head's z: with an outer-skin triangle straight in front, --margin less its distance (0 when
it stands --margin or more behind); with none in front and one straight behind within --reach mm, its distance and --margin; else 0.
THE MOVE: each mix must hold jawOpen; a point's need at the mix divided by jawOpen's share there is what jawOpen's move of the point loses
along z; of the mixes the greatest is taken; points at one place take the greatest of theirs. One pass; the needs left after are printed.
Nothing else is written: no point at rest, no triangle, no normal, no colour, no other shape, no other draw, no x or y of jawOpen.
--by SHAPE (default jawOpen): the shape whose move along z takes the loss instead of jawOpen; every mix must then hold that shape, and a
face that does not hold it is not changed at all (--by viseme_aa: the laugh and jawOpen alone stay as the file has them). The report's
keys that say jawOpen then speak of that shape.
--lining-only-points: of THE POINTS only those at whose place no triangle that owns texels holds a point are moved (the lips' ring and
every skin point stay as the file has them; the lining behind them alone is sent back).
--way x,y,z (default 0,0,1): the line of the head's frame along which 'in front', 'behind' and the move are taken instead of z (for rows
that lie under a skin that faces down, like the jaw's underside, where a move along z never brings them behind it). The x and y of the
shape's move then change too; the record says the line.
What it does not read: how the place looks. That takes the stills from the seat and doubled_rows_cover.py on the file it wrote.
"""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit, glbio

ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--json', default=''); ap.add_argument('--rows', default=''); ap.add_argument('--box', default=''); ap.add_argument('--mixes', required=True)
ap.add_argument('--way', default='0,0,1'); ap.add_argument('--lining-only-points', action='store_true'); ap.add_argument('--under', type=float, default=15.0); ap.add_argument('--least-under', type=float, default=0.2); ap.add_argument('--margin', type=float, default=2.0); ap.add_argument('--reach', type=float, default=30.0); ap.add_argument('--out', default=''); ap.add_argument('--report', default=''); ap.add_argument('--by', default='jawOpen'); a = ap.parse_args()
for p in (a.glb, a.out): assert '/references/' not in os.path.abspath(p)
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
mixes = json.loads(a.mixes) if a.mixes.lstrip().startswith('{') else json.load(open(a.mixes)); rows = [int(r) for r in a.rows.split(',') if r]
if bool(rows) == bool(a.box): raise SystemExit('give --rows or --box, one of them')
J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); names = list(m['names']); T = np.asarray(m['T']).reshape(-1, 3).astype(np.int64); S0 = np.asarray(m['S'], np.float64); S = S0.copy()
way = np.array([float(v) for v in a.way.split(',')]); way = way / np.linalg.norm(way); turned = not np.allclose(way, [0, 0, 1]); S0u = S0
if turned:   # --way: 'in front' and the move are along this line of the head's frame instead of z; every array is read in a frame whose z is that line
    u = np.cross([0, 1.0, 0], way) if abs(way[1]) < 0.9 else np.cross(way, [1.0, 0, 0]); u = u / np.linalg.norm(u); v_ = np.cross(way, u); Rw = np.stack([u, v_, way]); S0 = S0u @ Rw.T; S = S0.copy()
P = np.asarray(m['P'], np.float64) * 1000 @ (Rw.T if turned else np.eye(3)); own = json.load(open(a.json or a.glb[:-4] + '.json'))['fit']['linings']['trianglesThatOwnTexels']; ji = names.index(a.by)
_, grp = np.unique(np.round(P * 1e3).astype(np.int64), axis=0, return_inverse=True); grp = grp.reshape(-1)
if rows: K = np.nonzero(np.isin(grp, np.unique(grp[T[rows].reshape(-1)])))[0]
else:
    bx = [float(v) for v in a.box.split(',')]; cand = np.nonzero((P[:, 0] >= bx[0]) & (P[:, 0] <= bx[1]) & (P[:, 1] >= bx[2]) & (P[:, 1] <= bx[3]) & (P[:, 2] >= bx[4]) & (P[:, 2] <= bx[5]))[0]; cand = np.intersect1d(cand, np.unique(T)); cg = set(grp[cand].tolist())
    A, Bb, C = P[T[:own, 0]], P[T[:own, 1]], P[T[:own, 2]]; fw = np.cross(Bb - A, C - A)[:, 2] > 0; keep = []
    for i in cand:                                             # a forward-facing triangle that owns texels, holding none of the box's places the point shares, straight in front within --under mm
        x, y, z = P[i]; c = np.nonzero(fw & (np.minimum(np.minimum(A[:, 0], Bb[:, 0]), C[:, 0]) <= x) & (np.maximum(np.maximum(A[:, 0], Bb[:, 0]), C[:, 0]) >= x) & (np.minimum(np.minimum(A[:, 1], Bb[:, 1]), C[:, 1]) <= y) & (np.maximum(np.maximum(A[:, 1], Bb[:, 1]), C[:, 1]) >= y))[0]
        c = c[(grp[T[c]] != grp[i]).all(1)]
        if not len(c): continue
        p_, q, d = A[c], Bb[c], C[c]; den = (q[:, 1] - d[:, 1]) * (p_[:, 0] - d[:, 0]) + (d[:, 0] - q[:, 0]) * (p_[:, 1] - d[:, 1]); ok = np.abs(den) > 1e-12; den = np.where(ok, den, 1)
        w0 = ((q[:, 1] - d[:, 1]) * (x - d[:, 0]) + (d[:, 0] - q[:, 0]) * (y - d[:, 1])) / den; w1 = ((d[:, 1] - p_[:, 1]) * (x - d[:, 0]) + (p_[:, 0] - d[:, 0]) * (y - d[:, 1])) / den; w2 = 1 - w0 - w1
        t = w0 * p_[:, 2] + w1 * q[:, 2] + w2 * d[:, 2] - z; hit = ok & (w0 >= 0) & (w1 >= 0) & (w2 >= 0) & (t > a.least_under) & (t <= a.under)
        if hit.any(): keep.append(i)
    K = np.nonzero(np.isin(grp, np.unique(grp[np.array(keep, int)])))[0]
if a.lining_only_points:   # of THE POINTS only those at whose place no triangle that owns texels holds a point: the lips' ring and every skin point stay as they are
    sg = np.zeros(int(grp.max()) + 1, bool); sg[grp[np.unique(T[:own])]] = True; nK = len(K); K = K[~sg[grp[K]]]; leftOut = nK - len(K)
isK = np.zeros(len(P), bool); isK[K] = True; To = T[:own][~isK[T[:own]].any(1)]


def pose(Sx, mix):
    Q = P.copy()
    for n, w in mix.items(): Q += w * Sx[names.index(n)] * 1000
    return Q


def hits(Q):
    """for each of THE POINTS: (least distance to an outer-skin triangle straight in front, least distance to one straight behind); inf when none"""
    A, Bb, C = Q[To[:, 0]], Q[To[:, 1]], Q[To[:, 2]]; fwd = np.cross(Bb - A, C - A)[:, 2] > 0; A, Bb, C = A[fwd], Bb[fwd], C[fwd]
    lox = np.minimum(np.minimum(A[:, 0], Bb[:, 0]), C[:, 0]); hix = np.maximum(np.maximum(A[:, 0], Bb[:, 0]), C[:, 0]); loy = np.minimum(np.minimum(A[:, 1], Bb[:, 1]), C[:, 1]); hiy = np.maximum(np.maximum(A[:, 1], Bb[:, 1]), C[:, 1])
    fr = np.full(len(K), np.inf); bk = np.full(len(K), np.inf)
    for k, i in enumerate(K):
        x, y, z = Q[i]; c = np.nonzero((lox <= x) & (hix >= x) & (loy <= y) & (hiy >= y))[0]
        if not len(c): continue
        p, q, d = A[c], Bb[c], C[c]; den = (q[:, 1] - d[:, 1]) * (p[:, 0] - d[:, 0]) + (d[:, 0] - q[:, 0]) * (p[:, 1] - d[:, 1]); ok = np.abs(den) > 1e-12; den = np.where(ok, den, 1)
        w0 = ((q[:, 1] - d[:, 1]) * (x - d[:, 0]) + (d[:, 0] - q[:, 0]) * (y - d[:, 1])) / den; w1 = ((d[:, 1] - p[:, 1]) * (x - d[:, 0]) + (p[:, 0] - d[:, 0]) * (y - d[:, 1])) / den; w2 = 1 - w0 - w1
        t = w0 * p[:, 2] + w1 * q[:, 2] + w2 * d[:, 2] - z; hit = ok & (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
        if (hit & (t > 0)).any(): fr[k] = t[hit & (t > 0)].min()
        if (hit & (t <= 0)).any(): bk[k] = (-t[hit & (t <= 0)]).min()
    return fr, bk


def need(Sx, mix):
    fr, bk = hits(pose(Sx, mix)); s = np.where(np.isfinite(fr), np.maximum(MARGIN - fr, 0), np.where(np.isfinite(bk) & (bk <= a.reach), bk + MARGIN, 0))
    g = np.zeros(int(grp.max()) + 1); np.maximum.at(g, grp[K], s); return g[grp[K]], fr, bk


MARGIN = np.full(len(K), a.margin)
if not rows: fr0, _ = hits(P); MARGIN = np.minimum(a.margin, np.where(np.isfinite(fr0), fr0, 0.0))  # with --box no point is asked to stand further under the skin than it stands at rest
r3 = lambda v: [None if not np.isfinite(x) else round(float(x), 2) for x in v]
summ = lambda s, fr, bk: dict(mostNeedMm=round(float(s.max()), 3), pointsWithANeed=int((s > 0).sum()), pointsWithNoSkinInFrontAndSkinBehindWithinReach=int((~np.isfinite(fr) & np.isfinite(bk) & (bk <= a.reach)).sum()), **(dict(mmToTheSkinInFront=r3(fr), mmToTheSkinBehind=r3(bk)) if len(K) <= 60 else {}))
before = {}; back = np.zeros(len(K))
for n, mix in mixes.items():
    if not mix.get(a.by): raise SystemExit(n + ' holds no ' + a.by)
    s, fr, bk = need(S, mix); before[n] = summ(s, fr, bk); back = np.maximum(back, s / mix[a.by])
S[ji][K, 2] -= back / 1000; after = {}
for n, mix in mixes.items():
    s, fr, bk = need(S, mix); after[n] = summ(s, fr, bk)
ch = np.abs(S[ji] - S0[ji]).max(1) * 1000
if turned: S = S0u.copy(); S[ji][K] -= (back / 1000)[:, None] * way; S0 = S0u   # only the named shape's move of THE POINTS is written, along the line; nothing else is turned there and back
out = dict(tool='pipeline/heads/donnie/tripo/rows_back.py', by=a.by, read=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=os.path.getsize(a.glb)), rows=rows, mixes=mixes, marginMm=a.margin, reachMm=a.reach,
           boxMm=a.box or None, **(dict(liningOnlyPoints=True, pointsLeftOutAtAPlaceASkinRowHolds=int(leftOut)) if a.lining_only_points else {}), **(dict(wayInTheHeadsFrame=[round(float(v), 4) for v in way], says="'along z' and 'x or y' in this record's keys speak of this line and of the two square to it; mostXOrYOfJawOpenChanged is in the head's own x and y") if turned else {}), thePoints=[int(k) for k in K] if len(K) <= 60 else len(K), thePointsPlacesAtRest=int(len(np.unique(grp[K]))), outerSkinTriangles=int(len(To)), jawOpensMoveOfEachPointLosesAlongZMm=[round(float(v), 3) for v in back] if len(K) <= 60 else dict(most=round(float(back.max()), 3), pointsOverNone=int((back > 0).sum())),
           pointsWhoseMoveChanged=int((ch > 0).sum()), mostAPointsMoveChangedMm=round(float(ch.max()), 3), jawOpensMostMoveMm=dict(before=round(float(np.linalg.norm(S0[ji], axis=1).max()) * 1000, 3), after=round(float(np.linalg.norm(S[ji], axis=1).max()) * 1000, 3)),
           before=before, after=after)
if a.out:
    mi_, pr_ = glbio.mesh(J, B, 'head')
    if set(pr_['attributes']) <= {'POSITION', 'NORMAL', 'TEXCOORD_0', 'COLOR_0', '_PART'}:
        m2 = dict(m); m2['S'] = S.astype(np.asarray(m['S']).dtype); J2, B2 = glbedit.replace(J, B, 'head', m2); glbedit.save(a.out, J2, B2); out['writtenBy'] = 'glbedit.replace: the draw made anew from its arrays'
    else:                                                      # a draw with rows glbedit does not write (the hair's _FLOW on rough): jawOpen's sparse list alone is written again, every other byte range carried (lip_moves_from_film.py's way)
        Jw = json.loads(json.dumps(J)); Bw = bytes(B); mi_, pr_ = glbio.mesh(Jw, Bw, 'head'); vw = lambda i: (lambda v: Bw[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']])(Jw['bufferViews'][i])
        blobs = [vw(i) for i in range(len(Jw['bufferViews']))]; used = {}
        for i, ac in enumerate(Jw['accessors']):
            for bv in ([ac['bufferView']] if 'bufferView' in ac else []) + ([ac['sparse']['indices']['bufferView'], ac['sparse']['values']['bufferView']] if 'sparse' in ac else []): used.setdefault(bv, []).append(i)
        ti = pr_['targets'][ji]['POSITION']; ac = Jw['accessors'][ti]
        if 'sparse' not in ac or 'bufferView' in ac: raise SystemExit('jawOpen is not a sparse list')
        for which in ('indices', 'values'):
            sp = ac['sparse'][which]
            if sp.get('byteOffset', 0) or used[sp['bufferView']] != [ti]: raise SystemExit('jawOpen shares its bytes')
        d = S[ji].astype(np.float32); idx = np.nonzero(np.abs(d).max(1) > 1e-9)[0]; ct = 5123 if len(P) < 65536 else 5125
        blobs[ac['sparse']['indices']['bufferView']] = idx.astype('<u2' if ct == 5123 else '<u4').tobytes(); ac['sparse']['indices']['componentType'] = ct
        blobs[ac['sparse']['values']['bufferView']] = d[idx].astype('<f4').tobytes(); ac['sparse']['count'] = int(len(idx)); ac['min'] = d.min(0).tolist(); ac['max'] = d.max(0).tolist()
        ob = bytearray()
        for i, v in enumerate(Jw['bufferViews']):
            while len(ob) % 4: ob.append(0)
            v['byteOffset'] = len(ob); v['byteLength'] = len(blobs[i]); ob += blobs[i]
        glbio.save(a.out, Jw, bytes(ob)); out['writtenBy'] = "jawOpen's sparse list alone written again, every other byte range carried"
    J3, B3 = glbedit.load(a.out); m3 = glbedit.read(J3, B3, 'head'); S3 = np.asarray(m3['S'], np.float64); other = [i for i in range(len(names)) if i != ji]
    out['wrote'] = dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)); out['mostAnyOtherShapeChanged'] = float(np.abs(S3[other] - S0[other]).max())
    out['mostXOrYOfJawOpenChanged'] = float(np.abs(S3[ji][:, :2] - S0[ji][:, :2]).max()); out['pointsAtRestMovedMost'] = float(np.abs(np.asarray(m3['P'], np.float64) - np.asarray(m['P'], np.float64)).max())
    out['pointsOfJawOpenChangedOnTheFileRead'] = int((np.abs(S3[ji] - S0[ji]).max(1) > 0).sum())
    out['trianglesSame'] = bool(np.array_equal(np.asarray(m3['T']), np.asarray(m['T']))); out['normalsSame'] = bool(np.array_equal(np.asarray(m3['N']), np.asarray(m['N'])))
    out['everyOtherDrawsBytesSame'] = 'not read here: glb_rows_diff.py reads it'
if a.report: json.dump(out, open(a.report, 'w'), indent=1)
print(json.dumps({k: v for k, v in out.items() if k not in ('mixes',)}, indent=None)[:3000])
