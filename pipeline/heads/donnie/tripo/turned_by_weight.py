#!/usr/bin/env python3
"""turned_by_weight.py: a READER: the skin triangles of shapes.test.mjs's row B1731 (6) that are turned over, at shares of three faces.

    python3 -B turned_by_weight.py HEAD.glb [HEAD.glb ...] [--out r.json]

The row's rule, word for word (turned_under_the_lip_by_part.py and unturn.py read the same count): a triangle of the draw head (hair,
_PART 6, left out) whose middle at rest stands within 60 mm of x 0, from 180 to 75 mm under the head's origin, in front of 40 mm behind
it, is turned over in a face when its own normal in the face points more than 90 degrees away from its normal at rest.
Faces: viseme_aa 1; jawOpen 1; viseme_aa 1 with jawOpen 0.749 (the row's second face). Each is laid at the shares 0.2, 0.3, 0.4, 0.5,
0.6, 0.8 and 1 of its weights. Beside each count: how many of them stand in the jaw's side behind (the middle at rest more than 45 mm
from x 0, lower than 130 mm under the origin, behind z 5). It changes nothing, judges nothing, holds no bar."""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit
ap = argparse.ArgumentParser(); ap.add_argument('heads', nargs='+'); ap.add_argument('--out'); a = ap.parse_args()
SHARES = (0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1.0); FACES = (('viseme_aa 1', {'viseme_aa': 1}), ('jawOpen 1', {'jawOpen': 1}), ('viseme_aa 1 with jawOpen 0.749', {'viseme_aa': 1, 'jawOpen': 0.749}))
doc = dict(tool='pipeline/heads/donnie/tripo/turned_by_weight.py', rowsBoxMm=[-60, 60, -180, -75, -40, None], jawsSideBehind='|x| over 45, y under -130, z under 5 (mm, the middle at rest)', shares=list(SHARES), files={})
for p in a.heads:
    assert '/references/' not in os.path.abspath(p)
    J, B = glbedit.load(p); m = glbedit.read(J, B, 'head'); P = np.asarray(m['P'], np.float64); T = np.asarray(m['T']); names = list(m['names']); S = np.asarray(m['S'], np.float64)
    tr = np.array(next(n for n in J['nodes'] if 'mesh' in n and J['meshes'][n['mesh']]['name'] == 'head').get('translation') or [0, 0, 0], float)
    part = np.asarray(m['part']).reshape(-1).round().astype(int) if m.get('part') is not None else np.zeros(len(P), int)
    mid = (P[T].mean(1) + tr) * 1000; box = (part[T] != 6).all(1) & (np.abs(mid[:, 0]) <= 60) & (mid[:, 1] >= -180) & (mid[:, 1] < -75) & (mid[:, 2] > -40)
    zone = box & (np.abs(mid[:, 0]) > 45) & (mid[:, 1] < -130) & (mid[:, 2] < 5)
    nrm = lambda X: np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]]); n0 = nrm(P); out = dict(sha256=hashlib.sha256(open(p, 'rb').read()).hexdigest(), faces={})
    for nm, f in FACES:
        r = []
        for s in SHARES:
            Q = P.copy()
            for k, w in f.items(): Q += s * w * S[names.index(k)]
            t = box & ((n0 * nrm(Q)).sum(1) < 0); r.append(dict(share=s, turned=int(t.sum()), ofThemInTheJawsSideBehind=int((t & zone).sum())))
        out['faces'][nm] = r; print(os.path.basename(p), out['sha256'][:8], nm, '| share: turned (in the jaw\'s side behind):', '; '.join('%s: %d (%d)' % (x['share'], x['turned'], x['ofThemInTheJawsSideBehind']) for x in r))
    doc['files'][os.path.basename(p)] = out
if a.out: json.dump(doc, open(a.out, 'w'), indent=1)
