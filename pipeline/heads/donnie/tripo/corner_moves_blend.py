#!/usr/bin/env python3
"""corner_moves_blend.py: a TRIAL on a COPY (B2773 (1), B2796 (1), film's mouth corners at the widest speech). Read first: at each corner
the skin points that lie within a few mm of the lip loop's corner at rest take moves in jawOpen and viseme_aa that differ by 7 to 10 mm
across (and as much in depth) from the move of the loop's corner point on the upper lip's side, so at the widest speech the cheek's skin
beside the corner travels in over the corner and is drawn inside the opening.
In the named shapes, every point of the head's draw (skin and lining alike) that lies within R mm of a centre at rest takes w of the
named point's move and keeps 1 - w of its own, w = 1 - d / R (d its mm from the centre at rest): 1 at the centre, 0 at R.

    python3 corner_moves_blend.py --glb IN.glb --shapes jawOpen,viseme_aa --zones "cx,cy,cz:R:POINT[;...]" --out /tmp/OUT.glb [--report r.json]

It moves no point at rest, no row, no normal, no shape it is not given, and no draw but the head's. Points that share a place at rest
share d and so keep the same blend. It says: the points changed in each zone, how far each shape's move of a point changed (middle,
most), and what differs in the file written. What it cannot say: what a px shows.
"""
import argparse, hashlib, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.dirname(HERE))
import glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--shapes', required=True); ap.add_argument('--zones', required=True); ap.add_argument('--out', required=True); ap.add_argument('--report'); a = ap.parse_args()
assert '/references/' not in os.path.abspath(a.glb) and os.path.abspath(a.out).startswith('/tmp/'), 'a trial copy is written under /tmp'
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); names = list(m['names']); S0 = np.asarray(m['S'], np.float64); S = S0.copy(); P = np.asarray(m['P'], np.float64) * 1000
si = [names.index(s) for s in a.shapes.split(',')]; zones = []; changed = np.zeros(len(P), bool)
for z in a.zones.split(';'):
    c, R, ref = z.split(':'); c = np.array([float(v) for v in c.split(',')]); R = float(R); ref = int(ref); d = np.linalg.norm(P - c, axis=1); ix = np.nonzero(d < R)[0]; w = (1 - d[ix] / R)[:, None]; ch = {}
    for s, i in zip(a.shapes.split(','), si):
        new = (1 - w) * S[i][ix] + w * S0[i][ref]; ch[s] = np.linalg.norm(new - S[i][ix], axis=1) * 1000; S[i][ix] = new
    changed[ix] = True
    zones.append(dict(centreMm=c.tolist(), radiusMm=R, thePointWhoseMoveIsTaken=ref, itsPlaceAtRestMm=[round(float(v), 3) for v in P[ref]], itsMmFromTheCentre=round(float(d[ref]), 3), points=len(ix),
                      itsMoveMm={s: [round(float(v) * 1000, 3) for v in S0[i][ref]] for s, i in zip(a.shapes.split(','), si)},
                      mmEachShapesMoveOfAPointChanged={s: dict(middle=round(float(np.median(v)), 3), most=round(float(v.max()), 3)) for s, v in ch.items()}))
out = dict(tool='pipeline/heads/donnie/tripo/corner_moves_blend.py', read=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=os.path.getsize(a.glb)), shapes=a.shapes.split(','), zones=zones, pointsChanged=int(changed.sum()))
m2 = dict(m); m2['S'] = S.astype(np.asarray(m['S']).dtype); J2, B2 = glbedit.replace(J, B, 'head', m2); glbedit.save(a.out, J2, B2)
J3, B3 = glbedit.load(a.out); m3 = glbedit.read(J3, B3, 'head'); S3 = np.asarray(m3['S'], np.float64); other = [i for i in range(len(names)) if i not in si]
out.update(wrote=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)), mostAnyOtherShapeChanged=float(np.abs(S3[other] - S0[other]).max()), mostAnyOtherPointsMoveChanged=float(np.abs(S3[:, ~changed] - S0[:, ~changed]).max()),
           pointsAtRestMovedMost=float(np.abs(np.asarray(m3['P'], np.float64) - np.asarray(m['P'], np.float64)).max()), trianglesSame=bool(np.array_equal(np.asarray(m3['T']), np.asarray(m['T']))), normalsSame=bool(np.array_equal(np.asarray(m3['N']), np.asarray(m['N']))),
           everyOtherDrawsBytesSame='not read here: glb_rows_diff.py reads it')
if a.report: json.dump(out, open(a.report, 'w'), indent=1)
print(json.dumps(out)[:1500])
