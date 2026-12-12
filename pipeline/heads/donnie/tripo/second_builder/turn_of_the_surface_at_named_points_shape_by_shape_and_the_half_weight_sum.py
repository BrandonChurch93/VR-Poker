#!/usr/bin/env python3
"""turn_of_the_surface_at_named_points_shape_by_shape_and_the_half_weight_sum.py (second builder; Dec 11, after B6672): read only.
A SUM IN MEMORY; no head file is made.

    python3 -B turn_of_the_surface_at_named_points_shape_by_shape_and_the_half_weight_sum.py --head H.glb --json TIER.json
        --points-from RECORD.json [--points-from RECORD2.json ..] --out O.json

The named points are the "point" cells of "the20PointsWithMostFramesFurtherOffOnB" in each RECORD (records of my two
where_the_further_off_points_lie_... readers), taken together. For EACH shape of H alone, at the named points it moves by 0.05 mm
or more at weight 1 (the first builder's line of shape_normals.py, copied):
  - how far the moved surface's normal stands from the rest surface's there, at weight 1 and at weight 0.5 (degrees);
  - the off of the shaded normal from the wanted one (his arithmetic, copied) at weight 1 and at weight 0.5, with rows none (A, H as
    it stands) and with one row for that shape made in memory at weight 1 as my by-sum readers make it (B).
So B's off at weight 0.5 is what a row made at the whole shape leaves when the page lays half of it. One shape at a time; no face of
a file. It is a sum, not a draw: it says nothing of a px, judges nothing and calls nothing MET."""
import argparse, hashlib, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(HERE))
import glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--json', required=True)
ap.add_argument('--points-from', action='append', required=True); ap.add_argument('--out', required=True)
g = ap.parse_args()
ang = lambda u, v: np.degrees(np.arccos(np.clip((u * v).sum(1), -1, 1)))
J, B_ = glbio.load(g.head); mi, pr = glbio.mesh(J, B_, 'head'); names = (J['meshes'][mi].get('extras') or {}).get('targetNames') or []
P0 = glbio.acc(J, B_, pr['attributes']['POSITION']).astype(float); N0 = glbio.acc(J, B_, pr['attributes']['NORMAL']).astype(float)
T = glbio.acc(J, B_, pr['indices']).reshape(-1, 3).astype(int)
own = json.load(open(g.json))['fit']['linings']['trianglesThatOwnTexels']; TS = T[:own]
skin = np.zeros(len(P0), bool); skin[TS.ravel()] = True; skin &= np.linalg.norm(N0, axis=1) > 1e-6
N0 /= np.maximum(np.linalg.norm(N0, axis=1, keepdims=True), 1e-12)
for t in pr['targets']: assert 'NORMAL' not in t, 'this sum is for a file whose shapes carry POSITION alone'
n0 = glbedit.normals(P0, TS); mm = P0 * 1000
pts = sorted({int(p['point']) for r in g.points_from for p in json.load(open(r))['the20PointsWithMostFramesFurtherOffOnB']})
pts = np.array(pts); assert skin[pts].all(), 'a named point is no skin point'
def wanted_under(P1):
    n1 = glbedit.normals(P1, TS); ax = np.cross(n0, n1); s_ = np.linalg.norm(ax, axis=1, keepdims=True); c_ = (n0 * n1).sum(1, keepdims=True); kx = ax / np.maximum(s_, 1e-12)
    w = N0 * c_ + np.cross(kx, N0) * s_ + kx * (kx * N0).sum(1, keepdims=True) * (1 - c_)
    return np.where(s_ < 1e-9, N0, w), n1
def unit(v):
    with np.errstate(invalid='ignore'): return v / np.linalg.norm(v, axis=1, keepdims=True)
r1 = lambda v: round(float(v), 1)
rows = []
for i, s in enumerate(names):
    d = glbio.acc(J, B_, pr['targets'][i]['POSITION']).astype(float)
    mv = np.linalg.norm(d[pts], axis=1) * 1000 >= 0.05
    if not mv.any(): rows.append(dict(shape=s, namedPointsItMoves=0)); continue
    q = pts[mv]
    w1, n1 = wanted_under(P0 + d); wh, nh = wanted_under(P0 + 0.5 * d)
    keep = skin & (np.linalg.norm(d, axis=1) > 1e-9) & (ang(n0, n1) > 5); row = np.where(keep[:, None], w1 - N0, 0.0)
    t1 = ang(n0[q], n1[q]); th = ang(n0[q], nh[q])
    a1 = ang(N0[q], w1[q]); ah = ang(N0[q], wh[q])
    b1 = ang(unit(N0[q] + row[q]), w1[q]); bh = ang(unit(N0[q] + 0.5 * row[q]), wh[q])
    rows.append(dict(shape=s, namedPointsItMoves=int(mv.sum()), namedPointsGivenARow=int(keep[q].sum()),
                     surfaceTurnAtWeight1Deg=dict(greatest=r1(t1.max()), median=r1(np.median(t1)), pointsOver45=int((t1 > 45).sum()), pointsOver90=int((t1 > 90).sum())),
                     surfaceTurnAtWeightHalfDeg=dict(greatest=r1(th.max()), median=r1(np.median(th))),
                     offRowsNoneDeg=dict(atWeight1Greatest=r1(a1.max()), atWeightHalfGreatest=r1(ah.max()), atWeightHalfPointsOver10=int((ah > 10).sum())),
                     offWithItsRowDeg=dict(atWeight1Greatest=r1(np.nanmax(b1)), atWeightHalfGreatest=r1(np.nanmax(bh)), atWeightHalfPointsOver10=int((bh > 10).sum()),
                                           atWeightHalfPointsFurtherOffThanRowsNoneByOver10=int((bh - ah > 10).sum()))))
mvd = [r for r in rows if r['namedPointsItMoves']]
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/turn_of_the_surface_at_named_points_shape_by_shape_and_the_half_weight_sum.py',
           firstLine='A SUM IN MEMORY; no head file made; one shape at a time, no face of a file; it calls nothing MET',
           head=dict(file=os.path.basename(g.head), sha256=hashlib.sha256(open(g.head, 'rb').read()).hexdigest()), pointsFrom=[os.path.basename(r) for r in g.points_from],
           namedPoints=len(pts), namedPointsBoxMm=[[r1(v) for v in mm[pts].min(0)], [r1(v) for v in mm[pts].max(0)]], shapesOfTheFile=len(names),
           shapesThatMoveANamedPoint=len(mvd), shapesThatTurnANamedPointOver45AtWeight1=sum(1 for r in mvd if r['surfaceTurnAtWeight1Deg']['pointsOver45']),
           shapesThatTurnANamedPointOver90AtWeight1=sum(1 for r in mvd if r['surfaceTurnAtWeight1Deg']['pointsOver90']),
           shapesWhoseRowLeavesANamedPointOver10OffAtWeightHalf=sum(1 for r in mvd if r['offWithItsRowDeg']['atWeightHalfPointsOver10']),
           shapesWhoseRowLeavesANamedPointFurtherOffAtWeightHalfByOver10=sum(1 for r in mvd if r['offWithItsRowDeg']['atWeightHalfPointsFurtherOffThanRowsNoneByOver10']),
           byGreatestTurnAtWeight1=[r['shape'] for r in sorted(mvd, key=lambda r: -r['surfaceTurnAtWeight1Deg']['greatest'])],
           shapes=rows)
json.dump(out, open(g.out, 'w'), indent=1)
print('named points', len(pts), 'shapes', len(names), 'that move one', len(mvd))
