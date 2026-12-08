#!/usr/bin/env python3
"""lining_rides_the_ring.py: a TRIAL on a COPY (B2529 (4), film's corners): in the named shapes, each point of the mouth's lining that is
JOINED BY A LINING ROW to a point at a place the skin holds (the lips' ring) and lies in a box at rest is given the move of those ring
points (their mean, each weighed by one over its mm from the point at rest), so that the lining's first row of points keeps beside the
ring when the mouth opens as it lies beside it at rest. Read first: rows_back.py's f13 left lining rows at the corner whose one lining
point moved 2.2 to 8.0 mm apart from the ring point it lies 0.55 to 1.68 mm from at rest.

    python3 lining_rides_the_ring.py --glb IN.glb --json HEAD.json --shapes jawOpen,viseme_aa --box-mm "x0,x1,y0,y1,z0,z1[;...]" --out /tmp/OUT.glb [--report r.json]

It moves no point at rest, no point at a place the skin holds, no row, no normal, no shape it is not given, and no draw but the head's.
It says: the points changed, how far each shape's move of a point changed (middle, most), how far a changed point then stands from the
moved ring points it rides with against the same at rest, and what differs in the file written. What it cannot say: what a px shows.
"""
import argparse, hashlib, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.dirname(HERE))
import glbedit, glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--json', required=True); ap.add_argument('--shapes', required=True); ap.add_argument('--box-mm', required=True); ap.add_argument('--out', required=True); ap.add_argument('--report'); a = ap.parse_args()
assert '/references/' not in os.path.abspath(a.glb) and os.path.abspath(a.out).startswith('/tmp/'), 'a trial copy is written under /tmp'
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); names = list(m['names']); T = np.asarray(m['T']).reshape(-1, 3).astype(np.int64); S0 = np.asarray(m['S'], np.float64); S = S0.copy(); P = np.asarray(m['P'], np.float64) * 1000
own = json.load(open(a.json))['fit']['linings']['trianglesThatOwnTexels']; _, grp = np.unique(np.round(P * 1e3).astype(np.int64), axis=0, return_inverse=True); grp = grp.reshape(-1)
sg = np.zeros(int(grp.max()) + 1, bool); sg[grp[np.unique(T[:own])]] = True; inbox = np.zeros(len(P), bool)
for bx in a.box_mm.split(';'):
    b = [float(v) for v in bx.split(',')]; inbox |= (P[:, 0] >= b[0]) & (P[:, 0] <= b[1]) & (P[:, 1] >= b[2]) & (P[:, 1] <= b[3]) & (P[:, 2] >= b[4]) & (P[:, 2] <= b[5])
joined = {}                                                   # place of a lining-only point -> the ring points (points at a place the skin holds) a lining row joins it to
for t in T[own:]:
    for p in t:
        if sg[grp[p]] or not inbox[p]: continue
        for q in t:
            if sg[grp[q]]: joined.setdefault(int(grp[p]), set()).add(int(q))
si = [names.index(s) for s in a.shapes.split(',')]; ch = {s: [] for s in a.shapes.split(',')}; apart = dict(atRest=[], before={s: [] for s in ch}, after={s: [] for s in ch}); pts = []
for g, qs in joined.items():
    ps = np.nonzero(grp == g)[0]; qs = sorted(qs); d = np.linalg.norm(P[qs] - P[ps[0]], axis=1); w = 1 / np.maximum(d, 1e-3); w = w / w.sum(); pts.extend(int(p) for p in ps); apart['atRest'].append(float(d.min()))
    for s, i in zip(ch, si):
        new = (S0[i][qs] * w[:, None]).sum(0); ch[s].append(float(np.linalg.norm(new - S0[i][ps[0]]) * 1000)); S[i][ps] = new
        apart['before'][s].append(float(np.linalg.norm((P[qs] + S0[i][qs] * 1000) - (P[ps[0]] + S0[i][ps[0]] * 1000), axis=1).min())); apart['after'][s].append(float(np.linalg.norm((P[qs] + S0[i][qs] * 1000) - (P[ps[0]] + new * 1000), axis=1).min()))
r3 = lambda v: round(float(v), 3); mm = lambda v: dict(middle=r3(np.median(v)), most=r3(np.max(v))) if len(v) else None
out = dict(tool='pipeline/heads/donnie/tripo/lining_rides_the_ring.py', read=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=os.path.getsize(a.glb)), shapes=list(ch), boxMm=a.box_mm, placesOfLiningPointsJoinedToTheRingInTheBox=len(joined), thePoints=sorted(pts),
           mmEachShapesMoveOfAPointChanged={s: mm(v) for s, v in ch.items()}, mmFromThePointToItsNearestRingPoint=dict(atRest=mm(apart['atRest']), withTheShapeAt1Before={s: mm(v) for s, v in apart['before'].items()}, withTheShapeAt1After={s: mm(v) for s, v in apart['after'].items()}))
m2 = dict(m); m2['S'] = S.astype(np.asarray(m['S']).dtype); J2, B2 = glbedit.replace(J, B, 'head', m2); glbedit.save(a.out, J2, B2)
J3, B3 = glbedit.load(a.out); m3 = glbedit.read(J3, B3, 'head'); S3 = np.asarray(m3['S'], np.float64); other = [i for i in range(len(names)) if i not in si]; isP = np.zeros(len(P), bool); isP[pts] = True
out.update(wrote=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)), mostAnyOtherShapeChanged=float(np.abs(S3[other] - S0[other]).max()), mostAnyOtherPointsMoveChanged=float(np.abs(S3[:, ~isP] - S0[:, ~isP]).max()),
           pointsAtRestMovedMost=float(np.abs(np.asarray(m3['P'], np.float64) - np.asarray(m['P'], np.float64)).max()), trianglesSame=bool(np.array_equal(np.asarray(m3['T']), np.asarray(m['T']))), normalsSame=bool(np.array_equal(np.asarray(m3['N']), np.asarray(m['N']))),
           everyOtherDrawsBytesSame='not read here: glb_rows_diff.py reads it')
if a.report: json.dump(out, open(a.report, 'w'), indent=1)
print(json.dumps({k: v for k, v in out.items() if k != 'thePoints'})[:1800])
