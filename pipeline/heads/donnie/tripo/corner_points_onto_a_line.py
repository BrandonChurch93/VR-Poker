#!/usr/bin/env python3
"""corner_points_onto_a_line.py: a TRIAL on a COPY (B2834 (1), B2851 (1): film's skin inside the opening at the widest speech).
Read first, on film sha256 e4ee031d with the lining's move mended (lining_keeps_behind_the_skin_beside_it.py): at the image-right
corner the lip loop runs from point 2918 over 2720 and 2588 to the corner's cluster (2464, 2222, 2401, 8154, 2342) and back over 2157
to 2105; at the widest speech the upper lip's skin beside 2918 stands some 9 mm nearer the seat than the cluster, so from the seat the
opening ends in a spike some 6 px long and 2 to 3 px tall between the two runs, and box_px_what.py counts the skin above it as
inside the opening.

    python3 corner_points_onto_a_line.py --glb IN.glb --shape viseme_aa --mix viseme_aa=1,jawOpen=0.749 --line A,B \
        --points "P[,P...]:t;P:t" [--blend-mm R] [--nudge "POINT:x,y,z:r[;...]"] --out /tmp/OUT.glb [--report r.json]

--points: in the named shape, each named point (and every point of the head's draw that shares its place at rest) takes an added move
so that at the mix it stands on the straight line from point A to point B as those two stand at the mix, t of the way from A.
--blend-mm R: every other point within R mm AT REST of the named points' middle (A, B and the points that share their places left
out) takes (1 - d / R) of the named points' mean added move.
--nudge: every point within r mm AT THE MIX of POINT's place at the mix takes (1 - d / r) of the vector x,y,z (mm, the head's own
axes) as an added move in the named shape.
It moves no point at rest, no row, no normal, no other shape and no draw but the head's. It says: the points changed, how far each
added move is (middle, most), each named point's added move, and what differs in the file written. What it cannot say: what a px shows.
"""
import argparse, collections, hashlib, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.dirname(HERE))
import glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--shape', required=True); ap.add_argument('--mix', required=True); ap.add_argument('--line'); ap.add_argument('--points')
ap.add_argument('--blend-mm', type=float, default=0); ap.add_argument('--nudge'); ap.add_argument('--out', required=True); ap.add_argument('--report'); a = ap.parse_args()
assert '/references/' not in os.path.abspath(a.glb) and os.path.abspath(a.out).startswith('/tmp/'), 'a trial copy is written under /tmp'
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); names = list(m['names']); S0 = np.asarray(m['S'], np.float64); P = np.asarray(m['P'], np.float64)
mix = {k: float(v) for k, v in (p.split('=') for p in a.mix.split(','))}; si = names.index(a.shape); wS = mix[a.shape]; assert wS > 0
W = P + sum(w * S0[names.index(k)] for k, w in mix.items())
key = lambda i: tuple(np.round(P[i] * 1000, 3)); by = collections.defaultdict(list)
for i in range(len(P)): by[key(i)].append(i)
add = np.zeros_like(P); named = []; told = []; out = dict(tool='pipeline/heads/donnie/tripo/corner_points_onto_a_line.py', read=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=os.path.getsize(a.glb)), shape=a.shape, mix=mix)
if a.points:
    A_, B_ = (int(v) for v in a.line.split(',')); fixed = set(by[key(A_)]) | set(by[key(B_)])
    for part in a.points.split(';'):
        ps, t = part.split(':'); t = float(t)
        for p in ps.split(','):
            p = int(p); assert p not in fixed
            for q in by[key(p)]:
                if q in named: continue
                add[q] = ((1 - t) * W[A_] + t * W[B_] - W[q]) / wS; named.append(q)
            told.append(dict(point=p, pointsAtItsPlace=len(by[key(p)]), wayAlongTheLine=t, addedMoveMm=[round(float(v) * 1000, 3) for v in add[p]], mm=round(float(np.linalg.norm(add[p]) * 1000), 3)))
    blended = 0
    if a.blend_mm > 0:
        cen = P[named].mean(0); mv = add[named].mean(0); d = np.linalg.norm(P - cen, axis=1) * 1000
        for i in np.nonzero(d < a.blend_mm)[0]:
            if int(i) not in fixed and int(i) not in named: add[i] = (1 - d[i] / a.blend_mm) * mv; blended += 1
    out.update(line=dict(fromPoint=A_, toPoint=B_, mmBetweenThemAtTheMix=round(float(np.linalg.norm(W[A_] - W[B_]) * 1000), 3)), named=told, blendMm=a.blend_mm, pointsBlended=blended)
nudges = []
for part in (a.nudge.split(';') if a.nudge else []):
    p, vec, r = part.split(':'); p = int(p); vec = np.array([float(v) for v in vec.split(',')]) / 1000; r = float(r); d = np.linalg.norm(W - W[p], axis=1) * 1000; ix = np.nonzero(d < r)[0]
    add[ix] += (1 - d[ix] / r)[:, None] * vec / wS; nudges.append(dict(point=p, vectorMm=(vec * 1000).tolist(), radiusMmAtTheMix=r, points=len(ix)))
if nudges: out['nudges'] = nudges
ch = np.linalg.norm(add, axis=1) * 1000; changed = ch > 0; S = S0.copy(); S[si] += add
m2 = dict(m); m2['S'] = S.astype(np.asarray(m['S']).dtype); J2, B2 = glbedit.replace(J, B, 'head', m2); glbedit.save(a.out, J2, B2)
J3, B3 = glbedit.load(a.out); m3 = glbedit.read(J3, B3, 'head'); S3 = np.asarray(m3['S'], np.float64); other = [i for i in range(len(names)) if i != si]
out.update(pointsChanged=int(changed.sum()), addedMoveMm=dict(middle=round(float(np.median(ch[changed])), 3), most=round(float(ch.max()), 3)) if changed.any() else None,
           wrote=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)), mostAnyOtherShapeChanged=float(np.abs(S3[other] - S0[other]).max()), mostAnyOtherPointsMoveChanged=float(np.abs(S3[:, ~changed] - S0[:, ~changed]).max()),
           pointsAtRestMovedMost=float(np.abs(np.asarray(m3['P'], np.float64) - P).max()), trianglesSame=bool(np.array_equal(np.asarray(m3['T']), np.asarray(m['T']))), normalsSame=bool(np.array_equal(np.asarray(m3['N']), np.asarray(m['N']))),
           everyOtherDrawsBytesSame='not read here: glb_rows_diff.py reads it')
if a.report: json.dump(out, open(a.report, 'w'), indent=1)
print(json.dumps({k: out[k] for k in ('pointsChanged', 'addedMoveMm', 'wrote', 'mostAnyOtherShapeChanged', 'pointsAtRestMovedMost', 'trianglesSame', 'normalsSame')}))
