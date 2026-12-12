#!/usr/bin/env python3
"""area_and_least_height_of_the_triangles_round_the_place_at_named_points_at_rest.py (second builder; Dec 11, after B6672): read only. REST ALONE.

    python3 -B area_and_least_height_of_the_triangles_round_the_place_at_named_points_at_rest.py --head H.glb --json TIER.json
        --points-from RECORD.json [--points-from RECORD2.json ..] [--box=-45,-110,45,-70] --out O.json

The named points and the places (rounded to 1e-6 of the file's unit, as glbedit.normals rounds them) are taken as my
the_place_shared_at_rest_and_its_parting_at_named_points_shape_by_shape.py takes them. For each named point, over the skin triangles
(those that own texels) round its place at rest: their number, the sum of their areas (mm2), the least and the greatest area, and the
least height of any of them (mm: twice the area over the longest side; a triangle of small height turns its normal far when a corner
moves by about that height). The same four numbers' medians are said for every skin point of --box, to set the named ones beside.
For each named point too: the greatest move (mm) that a hundredth of any one shape gives it. No shape is laid; nothing is summed over
frames. It says nothing of a px, judges nothing and calls nothing MET."""
import argparse, hashlib, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(HERE))
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--json', required=True)
ap.add_argument('--points-from', action='append', required=True); ap.add_argument('--box', default='-45,-110,45,-70'); ap.add_argument('--out', required=True)
g = ap.parse_args()
J, B_ = glbio.load(g.head); mi, pr = glbio.mesh(J, B_, 'head'); names = (J['meshes'][mi].get('extras') or {}).get('targetNames') or []
P0 = glbio.acc(J, B_, pr['attributes']['POSITION']).astype(float); N0 = glbio.acc(J, B_, pr['attributes']['NORMAL']).astype(float)
T = glbio.acc(J, B_, pr['indices']).reshape(-1, 3).astype(int)
own = json.load(open(g.json))['fit']['linings']['trianglesThatOwnTexels']; TS = T[:own]
used = np.zeros(len(P0), bool); used[TS.ravel()] = True; skin = used & (np.linalg.norm(N0, axis=1) > 1e-6); mm = P0 * 1000
pts = np.array(sorted({int(p['point']) for r in g.points_from for p in json.load(open(r))['the20PointsWithMostFramesFurtherOffOnB']})); assert skin[pts].all()
_, w = np.unique(np.round(P0 / 1e-6).astype(np.int64), axis=0, return_inverse=True); w = w.ravel(); NP = w.max() + 1
a, b, c = mm[TS[:, 0]], mm[TS[:, 1]], mm[TS[:, 2]]
area = np.linalg.norm(np.cross(b - a, c - a), axis=1) / 2
side = np.maximum(np.maximum(np.linalg.norm(b - a, axis=1), np.linalg.norm(c - b, axis=1)), np.linalg.norm(a - c, axis=1))
height = np.where(side > 0, 2 * area / np.maximum(side, 1e-30), 0.0)
cnt = np.zeros(NP, int); asum = np.zeros(NP); amin = np.full(NP, np.inf); amax = np.zeros(NP); hmin = np.full(NP, np.inf)
for k in range(3):
    np.add.at(cnt, w[TS[:, k]], 1); np.add.at(asum, w[TS[:, k]], area); np.minimum.at(amin, w[TS[:, k]], area); np.maximum.at(amax, w[TS[:, k]], area); np.minimum.at(hmin, w[TS[:, k]], height)
small = np.zeros(len(pts))
for i, s in enumerate(names):
    d = glbio.acc(J, B_, pr['targets'][i]['POSITION']).astype(float); small = np.maximum(small, 0.01 * np.linalg.norm(d[pts], axis=1) * 1000)
x0, y0, x1, y1 = [float(v) for v in g.box.split(',')]; inbox = skin & (mm[:, 0] >= x0) & (mm[:, 0] <= x1) & (mm[:, 1] >= y0) & (mm[:, 1] <= y1); bx = np.where(inbox)[0]
r4 = lambda v: round(float(v), 4)
points = [dict(point=int(p), xMm=round(float(mm[p, 0]), 1), yMm=round(float(mm[p, 1]), 1), zMm=round(float(mm[p, 2]), 1), skinTrianglesRoundItsPlace=int(cnt[w[p]]),
               sumOfTheirAreasMm2=r4(asum[w[p]]), leastAreaMm2=r4(amin[w[p]]), greatestAreaMm2=r4(amax[w[p]]), leastHeightMm=r4(hmin[w[p]]),
               greatestMoveAHundredthOfOneShapeGivesItMm=r4(small[j])) for j, p in enumerate(pts)]
med = lambda v: r4(np.median(v))
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/area_and_least_height_of_the_triangles_round_the_place_at_named_points_at_rest.py',
           firstLine='REST ALONE; no shape laid; no head file made; it calls nothing MET',
           head=dict(file=os.path.basename(g.head), sha256=hashlib.sha256(open(g.head, 'rb').read()).hexdigest()), pointsFrom=[os.path.basename(r) for r in g.points_from],
           namedPoints=len(pts), boxMm=[x0, y0, x1, y1], skinPointsOfTheBox=len(bx),
           named=dict(medianSumOfAreasMm2=med(asum[w[pts]]), medianLeastAreaMm2=med(amin[w[pts]]), medianLeastHeightMm=med(hmin[w[pts]]), leastOfTheLeastHeightsMm=r4(hmin[w[pts]].min()),
                      pointsWithALeastHeightUnder0_05Mm=int((hmin[w[pts]] < 0.05).sum()), pointsWithALeastHeightUnder0_2Mm=int((hmin[w[pts]] < 0.2).sum()),
                      pointsWithATriangleUnder0_001Mm2=int((amin[w[pts]] < 0.001).sum()), pointsWithATriangleUnder0_01Mm2=int((amin[w[pts]] < 0.01).sum()),
                      pointsWhoseLeastHeightIsUnderTheMoveOfAHundredthOfAShape=int((hmin[w[pts]] < small).sum())),
           allSkinPointsOfTheBox=dict(medianSumOfAreasMm2=med(asum[w[bx]]), medianLeastAreaMm2=med(amin[w[bx]]), medianLeastHeightMm=med(hmin[w[bx]]),
                                      pointsWithALeastHeightUnder0_05Mm=int((hmin[w[bx]] < 0.05).sum()), pointsWithALeastHeightUnder0_2Mm=int((hmin[w[bx]] < 0.2).sum()),
                                      pointsWithATriangleUnder0_001Mm2=int((amin[w[bx]] < 0.001).sum()), pointsWithATriangleUnder0_01Mm2=int((amin[w[bx]] < 0.01).sum())),
           points=points)
json.dump(out, open(g.out, 'w'), indent=1)
print('named points', len(pts), 'skin points of the box', len(bx))
