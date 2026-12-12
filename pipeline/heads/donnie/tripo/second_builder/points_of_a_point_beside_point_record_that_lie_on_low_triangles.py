#!/usr/bin/env python3
"""points_of_a_point_beside_point_record_that_lie_on_low_triangles.py (second builder; Dec 11, after B6776): read only. NO head file is
made; the only file written is its own record (--out). Run from the folder above:

    PYTHONPATH=. python3 -B second_builder/points_of_a_point_beside_point_record_that_lie_on_low_triangles.py \
        --head TIER.glb --json TIER.json --record R.json --under MM [--box=-45,-110,45,-70] --out O.json

A NEW FILE; no reader of mine is changed. --record is a record of my points_further_off_than_with_no_rows_under_a_face_for_two_sets_
of_rows_by_sum_no_file_made.py. For the points it lists as further off under its first set of rows and under its second, this counts
how many are LOW points: skin points of --box whose place (rounded to 1e-6 of the file's unit) is a corner of a skin triangle under
--under mm high at rest (twice its area over its longest side). Those lines are copied from my off_by_point_on_two_files_over_every_
frame_with_the_points_on_low_triangles_left_out.py. It changes nothing, says nothing of a px, supposes no cause and calls nothing MET."""
import argparse, hashlib, json, os, numpy as np, glbio
ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--json', required=True); ap.add_argument('--record', required=True)
ap.add_argument('--under', type=float, required=True); ap.add_argument('--box', default='-45,-110,45,-70'); ap.add_argument('--out', required=True); g = ap.parse_args()
J, B = glbio.load(g.head); mi, pr = glbio.mesh(J, B, 'head')
P0 = glbio.acc(J, B, pr['attributes']['POSITION']).astype(float); N0 = glbio.acc(J, B, pr['attributes']['NORMAL']).astype(float); T = glbio.acc(J, B, pr['indices']).reshape(-1, 3).astype(int)
own = json.load(open(g.json))['fit']['linings']['trianglesThatOwnTexels']; TS = T[:own]
skin = np.zeros(len(P0), bool); skin[TS.ravel()] = True; skin &= np.linalg.norm(N0, axis=1) > 1e-6; mm = P0 * 1000
x0, y0, x1, y1 = [float(v) for v in g.box.split(',')]; inbox = (mm[:, 0] >= x0) & (mm[:, 0] <= x1) & (mm[:, 1] >= y0) & (mm[:, 1] <= y1)
_, wp = np.unique(np.round(P0 / 1e-6).astype(np.int64), axis=0, return_inverse=True); wp = wp.ravel()
_a, _b, _c = mm[TS[:, 0]], mm[TS[:, 1]], mm[TS[:, 2]]; _ar = np.linalg.norm(np.cross(_b - _a, _c - _a), axis=1) / 2
_sd = np.maximum(np.maximum(np.linalg.norm(_b - _a, axis=1), np.linalg.norm(_c - _b, axis=1)), np.linalg.norm(_a - _c, axis=1))
_h = np.where(_sd > 0, 2 * _ar / np.maximum(_sd, 1e-30), 0.0); hmin = np.full(wp.max() + 1, np.inf)
for _k in range(3): np.minimum.at(hmin, wp[TS[:, _k]], _h)
low = skin & inbox & (hmin[wp] < g.under)
R = json.load(open(g.record)); sha = hashlib.sha256(open(g.head, 'rb').read()).hexdigest(); assert R['headSha256'] == sha, 'the record is of another head file'
f1 = {p['point'] for p in R['pointsFurtherOffUnderTheFirst']}; f2 = {p['point'] for p in R['pointsFurtherOffUnderTheSecond']}
cnt = lambda S: dict(points=len(S), onLowTriangles=int(sum(1 for i in S if low[i])), onFullTriangles=int(sum(1 for i in S if not low[i])))
out = dict(tool=os.path.basename(__file__), head=os.path.basename(g.head), headSha256=sha, record=os.path.basename(g.record), face=R['face'], boxMm=[x0, y0, x1, y1], underMm=g.under,
           skinPointsOfTheBox=int((skin & inbox).sum()), lowPointsOfTheBox=int(low.sum()),
           furtherOffUnderTheFirst=cnt(f1), furtherOffUnderTheSecond=cnt(f2), furtherOffUnderBoth=cnt(f1 & f2), underTheFirstAlone=cnt(f1 - f2), underTheSecondAlone=cnt(f2 - f1))
json.dump(out, open(g.out, 'w'), indent=1)
print(sha[:8], 'box skin', out['skinPointsOfTheBox'], 'low', out['lowPointsOfTheBox'], '| first', json.dumps(out['furtherOffUnderTheFirst']), '| second', json.dumps(out['furtherOffUnderTheSecond']), '| both', json.dumps(out['furtherOffUnderBoth']))
