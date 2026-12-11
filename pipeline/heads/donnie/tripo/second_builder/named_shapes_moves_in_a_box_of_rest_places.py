#!/usr/bin/env python3
"""Second builder, Dec 11. A READ OF A FILE BY ITS POINTS: it calls nothing MET, draws nothing, runs no row.

For each shape named, on the draw 'head' of one .glb:
- how many file points the shape moves by more than 0.001 mm (weight 1);
- how many of those stand, AT REST, inside a box given in mm (x0 x1 y0 y1, the head's own frame; z not asked);
- the largest move, in mm, of a point inside the box;
- the lowest rest y, in mm, of a point the shape moves by more than 0.01 mm.
A shape not in the file is printed as absent. Run: python3 -B this.py --glb F --shapes a b c --box x0 x1 y0 y1 [--out J]
"""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--shapes', nargs='+', required=True)
ap.add_argument('--box', nargs=4, type=float, required=True); ap.add_argument('--out'); a = ap.parse_args()
J, B = glbio.load(a.glb); H = glbio.read_mesh(J, B, 'head'); P = H['P'] * 1000.0; names = list(H['names'])
x0, x1, y0, y1 = a.box; inbox = (P[:, 0] >= x0) & (P[:, 0] <= x1) & (P[:, 1] >= y0) & (P[:, 1] <= y1)
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/' + os.path.basename(__file__),
           firstLine='A READ OF A FILE BY ITS POINTS: it calls nothing MET. Rest places in the head\'s own frame; not what a seat draws.',
           head=dict(file=os.path.basename(a.glb), sha256=hashlib.sha256(open(a.glb, 'rb').read()).hexdigest(), points=int(len(P)),
                     fitted=bool('part' in H), shapes=len(names)),
           boxMm=dict(x=[x0, x1], y=[y0, y1]), pointsAtRestInTheBox=int(inbox.sum()), shapes={})
for nm in a.shapes:
    if nm not in names: out['shapes'][nm] = 'absent'; continue
    d = np.linalg.norm(H['S'][names.index(nm)], axis=1) * 1000.0; mv = d > 0.001; big = d > 0.01
    out['shapes'][nm] = dict(pointsMovedOver0_001Mm=int(mv.sum()), ofThoseInTheBox=int((mv & inbox).sum()),
                             largestMoveInTheBoxMm=round(float(d[inbox].max()), 4) if inbox.any() else None,
                             largestMoveMm=round(float(d.max()), 3),
                             lowestRestYOfAPointMovedOver0_01Mm=round(float(P[big, 1].min()), 1) if big.any() else None)
print(out['head']['sha256'][:8], 'fitted' if out['head']['fitted'] else 'not fitted', 'points', len(P), 'in the box', int(inbox.sum()))
for nm, v in out['shapes'].items(): print(' ', nm, json.dumps(v))
if a.out: json.dump(out, open(a.out, 'w'), indent=1); print('wrote', a.out)
