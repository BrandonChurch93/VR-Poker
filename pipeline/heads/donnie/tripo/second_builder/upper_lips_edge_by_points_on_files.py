#!/usr/bin/env python3
"""upper_lips_edge_by_points_on_files.py: a READER of head files alone (no page, no light, no draw). Where the upper lip's lower
edge stands at rest and in ONE face, on upright cuts beside the mouth's middle, and how far each shape of the face carries it,
on each file named, so two tiers can be laid side by side. It changes nothing and judges nothing; it does not say how a lip looks.

    python3 -B second_builder/upper_lips_edge_by_points_on_files.py --file NAME=HEAD.glb [--file ...] --face '{"shape": w, ..}'
            [--cuts -15,-6,0,6,15] [--says "..."] --out r.json

In the head's own frame, mm: x to his left, y up, z forward. THE MOUTH'S POINTS: the points of the draw `head` with rest |x| under
30, y from -100 to -78 and z over 10. LOWER SIDE: a mouth's point that jawOpen at 1 moves down by more than half of the largest such
move among the mouth's points; else UPPER SIDE (lip_profile.py's rule). THE EDGE ON A CUT x = X: the upper-side points with rest
|x - X| under 2 whose rest y is within 1 mm of the lowest rest y among them. Said for each cut: the edge's points, their mean rest
y, their mean y in the face, their LOWEST y in the face among all upper-side points of the cut, and the mean y move each shape of
the face gives the edge at the face's weight (a shape named X stands for XLeft and XRight when the file holds those two and both
weights are equal in the face). numpy; glbio.py."""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--file', action='append', required=True); ap.add_argument('--face', required=True); ap.add_argument('--cuts', default='-15,-6,0,6,15'); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); face = json.loads(a.face); cuts = [float(v) for v in a.cuts.split(',')]
rep = dict(tool='pipeline/heads/donnie/tripo/second_builder/upper_lips_edge_by_points_on_files.py', toolSha256=sha(os.path.abspath(__file__)), says=a.says, face=face, cutsXMm=cuts, files={})
for spec in a.file:
    name, path = spec.split('=', 1); J, B = glbio.load(path); nd = [n for n in J['nodes'] if n.get('name') == 'head'][0]; m = J['meshes'][nd['mesh']]; p = m['primitives'][0]; tn = m['extras']['targetNames']
    P = glbio.acc(J, B, p['attributes']['POSITION']).astype(float) * 1000; D = {k: glbio.acc(J, B, p['targets'][tn.index(k)]['POSITION']).astype(float) * 1000 for k in face if k in tn}; jaw = glbio.acc(J, B, p['targets'][tn.index('jawOpen')]['POSITION']).astype(float) * 1000
    Q = P + sum(face[k] * D[k] for k in D); mouth = (np.abs(P[:, 0]) < 30) & (P[:, 1] > -100) & (P[:, 1] < -78) & (P[:, 2] > 10); lower = mouth & (jaw[:, 1] < 0.5 * jaw[mouth, 1].min()); upper = mouth & ~lower
    groups = {}
    for k in D:
        g = k[:-4] if k.endswith('Left') else k[:-5] if k.endswith('Right') else k
        groups.setdefault(g, []).append(k)
    one = dict(file=os.path.basename(path), sha256=sha(path), points=int(len(P)), mouthsPoints=int(mouth.sum()), upperSide=int(upper.sum()), lowerSide=int(lower.sum()), shapesOfTheFaceNotInTheFile=[k for k in face if k not in tn], cuts={})
    for X in cuts:
        u = np.where(upper & (np.abs(P[:, 0] - X) < 2))[0]
        if not len(u): one['cuts']['%+g' % X] = dict(upperSidePoints=0); continue
        e = u[P[u, 1] < P[u, 1].min() + 1.0]
        one['cuts']['%+g' % X] = dict(upperSidePoints=int(len(u)), edgePoints=int(len(e)), edgeRestYMm=round(float(P[e, 1].mean()), 2), edgeRestZMm=round(float(P[e, 2].mean()), 2), edgeYInTheFaceMm=round(float(Q[e, 1].mean()), 2), lowestYInTheFaceOfTheUpperSideMm=round(float(Q[u, 1].min()), 2),
                                      edgeYMoveByShapeMm={g: round(float(sum(face[k] * D[k][e, 1].mean() for k in ks)), 2) for g, ks in groups.items()})
    rep['files'][name] = one
    print(name, one['sha256'][:8], ' | '.join('%s: rest %.1f face %.1f lowest %.1f' % (c, v['edgeRestYMm'], v['edgeYInTheFaceMm'], v['lowestYInTheFaceOfTheUpperSideMm']) for c, v in one['cuts'].items() if v['upperSidePoints']))
json.dump(rep, open(a.out, 'w'), indent=1, allow_nan=False); json.load(open(a.out))
