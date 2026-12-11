#!/usr/bin/env python3
"""shape_normal_rows_in_boxes_whose_points_the_fitted_file_keeps.py: a READER of two files, by file and by sum, no make.
Run from the folder above with PYTHONPATH=. :

    python3 -B second_builder/shape_normal_rows_in_boxes_whose_points_the_fitted_file_keeps.py \
        --glb HEAD.glb --tier-json HEAD.json --fitted FITTED.glb [--shapes a,b,c] [--box NAME=x0,y0,x1,y1 ...] --out r.json

A READ THAT TAKES IN A FITTED FILE: it calls nothing MET and is not laid beside a read of a head file not fitted alone.
The rows are those of shape_normal_rows_over_5_degrees_in_boxes_of_rest_places_for_named_shapes.py (6a88dcff7), its rule word
for word in its lines, on HEAD.glb (NOT FITTED): a skin point that a shape moves and whose surface that shape alone at weight 1
turns by over 5 degrees, counted by where the point rests. NEW HERE: for each such row, does FITTED.glb's head draw hold a point
with the same TEXCOORD_0 (both parts within 1e-6) that one of its triangles or more uses? If so the row's point is "kept"; and
how far the nearest such fitted point stands from the head file's point at rest ("moved at rest" if over 0.01 mm). Per box and
in all of the skin: rows, rows kept, rows not kept, rows kept on a point moved at rest; and the same for the skin points that
rest in the box. It does not run the fit and does not say which step of the fit took a point out or moved it. A row "kept" here
is a row whose POINT the fitted file keeps; whether the fit would carry a shape's normal row through is another matter (my z2
record: it writes kept points' rows back as floats). It changes nothing, makes no head file, judges nothing."""
import argparse, hashlib, json, os, numpy as np, glbio, glbedit
from scipy.spatial import cKDTree
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--tier-json', required=True); ap.add_argument('--fitted', required=True)
ap.add_argument('--shapes'); ap.add_argument('--box', action='append'); ap.add_argument('--out', required=True); a = ap.parse_args()
J, B = glbio.load(a.glb)
mi, pr = glbio.mesh(J, B, 'head'); names = (J['meshes'][mi].get('extras') or {}).get('targetNames') or []
P0 = glbio.acc(J, B, pr['attributes']['POSITION']).astype(float); N0 = glbio.acc(J, B, pr['attributes']['NORMAL']).astype(float)
U0 = glbio.acc(J, B, pr['attributes']['TEXCOORD_0']).astype(float)
T = glbio.acc(J, B, pr['indices']).reshape(-1, 3).astype(int)
own = json.load(open(a.tier_json))['fit']['linings']['trianglesThatOwnTexels']; TS = T[:own]
skin = np.zeros(len(P0), bool); skin[TS.ravel()] = True; skin &= np.linalg.norm(N0, axis=1) > 1e-6; n0 = glbedit.normals(P0, TS)
ang = lambda u, v: np.degrees(np.arccos(np.clip((u * v).sum(1), -1, 1)))
pair = lambda b: [b + 'Left', b + 'Right']
laugh = ['jawOpen'] + pair('mouthSmile') + pair('cheekSquint') + pair('mouthLowerDown') + pair('mouthUpperUp') + pair('browOuterUp') + ['browInnerUp'] + pair('eyeBlink')
shapes = a.shapes.split(',') if a.shapes else laugh
boxes = {'the lips box': [-45, -110, 45, -70], 'the -x end': [-40, -100, -20, -78], 'the +x end': [20, -100, 40, -78]}
if a.box: boxes = {b.split('=')[0]: [float(v) for v in b.split('=')[1].split(',')] for b in a.box}
mm = P0 * 1000; inb = {'all of the skin': np.ones(len(P0), bool), **{k: (mm[:, 0] >= v[0]) & (mm[:, 0] <= v[2]) & (mm[:, 1] >= v[1]) & (mm[:, 1] <= v[3]) for k, v in boxes.items()}}
J2, B2 = glbio.load(a.fitted); mi2, pr2 = glbio.mesh(J2, B2, 'head')
P2 = glbio.acc(J2, B2, pr2['attributes']['POSITION']).astype(float); U2 = glbio.acc(J2, B2, pr2['attributes']['TEXCOORD_0']).astype(float)
T2 = glbio.acc(J2, B2, pr2['indices']).reshape(-1, 3).astype(int); used = np.bincount(T2.ravel(), minlength=len(P2)) > 0
tree = cKDTree(U2[used]); idx = np.nonzero(used)[0]
kept = np.zeros(len(P0), bool); far = np.full(len(P0), np.nan)
for i, hits in enumerate(tree.query_ball_point(U0, 1e-6, p=np.inf)):
    if hits:
        kept[i] = True; far[i] = float(np.linalg.norm(P2[idx[hits]] - P0[i], axis=1).min() * 1000)
moved = kept & (far > 0.01)
tot = {k: dict(rows=0, rowsKept=0, rowsNotKept=0, rowsKeptOnAPointMovedAtRest=0) for k in inb}; per = {}
for s in shapes:
    d = glbio.acc(J, B, pr['targets'][names.index(s)]['POSITION']).astype(float); n1 = glbedit.normals(P0 + d, TS)
    row = skin & (np.linalg.norm(d, axis=1) > 1e-9) & (ang(n0, n1) > 5); per[s] = {}
    for k, m in inb.items():
        r = dict(rows=int((row & m).sum()), rowsKept=int((row & m & kept).sum()), rowsNotKept=int((row & m & ~kept).sum()), rowsKeptOnAPointMovedAtRest=int((row & m & moved).sum()))
        per[s][k] = r
        for q in r: tot[k][q] += r[q]
pts = {k: dict(skinPoints=int((skin & m).sum()), kept=int((skin & m & kept).sum()), notKept=int((skin & m & ~kept).sum()), keptAndMovedAtRest=int((skin & m & moved).sum()),
               largestMoveAtRestMm=round(float(np.nanmax(np.where(skin & m & kept, far, np.nan))), 3) if (skin & m & kept).any() else None) for k, m in inb.items()}
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
out = {'tool': 'pipeline/heads/donnie/tripo/second_builder/' + os.path.basename(__file__), 'firstLine': 'A READ THAT TAKES IN A FITTED FILE: it calls nothing MET.',
       'head': {'file': os.path.basename(a.glb), 'sha256': sha(a.glb), 'points': int(len(P0)), 'skinPoints': int(skin.sum())},
       'fitted': {'file': a.fitted, 'sha256': sha(a.fitted), 'points': int(len(P2)), 'pointsATriangleUses': int(used.sum())},
       'shapes': shapes, 'boxesMm': boxes, 'uvWithin': 1e-6, 'movedAtRestOverMm': 0.01, 'skinPointsByBox': pts, 'rowsInAll': tot, 'rowsByShape': per}
print(out['firstLine']); print('head', out['head']['sha256'][:8], 'fitted', out['fitted']['sha256'][:8], 'shapes', len(shapes))
for k in inb: print(' ', k, '| points', pts[k], '| rows', tot[k])
json.dump(out, open(a.out, 'w'), indent=1); print('wrote', a.out)
