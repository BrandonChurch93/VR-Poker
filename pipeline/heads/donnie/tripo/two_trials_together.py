#!/usr/bin/env python3
"""two_trials_together.py: a READER: do two trials of one head file move the same vertices, and is a third file the two laid together?
For the draw head: the vertices each trial moves in each shape (over --eps mm), the vertices both move, the largest difference in mm
between BOTH's shapes and BASE's shapes plus the two trials' moves, and whether the rest points, normals, triangles and every draw but
head are the same arrays in BASE and BOTH. It reads only; it judges nothing.

    python3 -B two_trials_together.py --base B.glb --one NAME=A.glb --two NAME=C.glb --both D.glb [--eps 0.001] [--out r.json]"""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--base', required=True); ap.add_argument('--one', required=True); ap.add_argument('--two', required=True); ap.add_argument('--both', required=True)
ap.add_argument('--eps', type=float, default=0.001); ap.add_argument('--out', default=''); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
def rd(p):
    assert '/references/' not in os.path.abspath(p); J, B = glbedit.load(p); return {x['name']: glbedit.read(J, B, x['name']) for x in J['meshes']}
n1, p1 = a.one.split('=', 1); n2, p2 = a.two.split('=', 1); b, o, t, d = rd(a.base), rd(p1), rd(p2), rd(a.both); hb, ho, ht, hd = b['head'], o['head'], t['head'], d['head']
S = np.asarray(hb['S'], float) * 1000.0; m1 = np.asarray(ho['S'], float) * 1000.0 - S; m2 = np.asarray(ht['S'], float) * 1000.0 - S; md = np.asarray(hd['S'], float) * 1000.0 - S
v1 = np.linalg.norm(m1, axis=2) > a.eps; v2 = np.linalg.norm(m2, axis=2) > a.eps; names = list(hb['names'])
same = lambda k: bool(np.array_equal(np.asarray(hb[k]), np.asarray(hd[k])))
doc = dict(tool='pipeline/heads/donnie/tripo/two_trials_together.py', epsMm=a.eps, base=sha(a.base), one={n1: sha(p1)}, two={n2: sha(p2)}, both=sha(a.both),
           shapesMovedByOne={names[i]: int(v1[i].sum()) for i in range(len(names)) if v1[i].any()}, shapesMovedByTwo={names[i]: int(v2[i].sum()) for i in range(len(names)) if v2[i].any()},
           verticesBothMoveInOneShape=int((v1 & v2).sum()), largestMmBothAgainstBasePlusTheTwoMoves=round(float(np.abs(md - m1 - m2).max()), 5),
           largestMoveMm={n1: round(float(np.linalg.norm(m1, axis=2).max()), 3), n2: round(float(np.linalg.norm(m2, axis=2).max()), 3)},
           headOfBothAgainstBase=dict(restPointsSame=same('P'), normalsSame=same('N'), trianglesSame=same('T'), colourSame=same('C'), uvSame=same('UV')),
           otherDrawsSame={k: bool(all(np.array_equal(np.asarray(b[k][q]), np.asarray(d[k][q])) for q in ('P', 'T') )) for k in b if k != 'head'})
print(json.dumps(doc)[:1500])
if a.out: json.dump(doc, open(a.out, 'w'), indent=1)
