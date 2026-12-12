#!/usr/bin/env python3
"""the_place_shared_at_rest_and_its_parting_at_named_points_shape_by_shape.py (second builder; Dec 11, after B6672): read only.
A SUM IN MEMORY; no head file is made.

    python3 -B the_place_shared_at_rest_and_its_parting_at_named_points_shape_by_shape.py --head H.glb --json TIER.json
        --points-from RECORD.json [--points-from RECORD2.json ..] [--small 0.01] --out O.json

The named points are taken as my turn_of_the_surface_at_named_points_shape_by_shape_and_the_half_weight_sum.py takes them. The
"surface's own normal" of the first builder's arithmetic (glbedit.normals, not changed, called as it stands) is the area-weighted mean
of the skin triangles round EVERY POINT STANDING AT THAT PLACE (places rounded to 1e-6 of the file's unit). This reader says, for each
named point:
  - how many skin points stand at its place at rest (itself counted), and how many skin triangles lie round that place;
  - at rest, the length of the sum of those triangles' area normals over the sum of their lengths (1: they face one way; near 0: they
    face against each other, as two sheets that touch do);
and for EACH shape of H alone:
  - at weight 1, at how many named points the set of skin points sharing its place is not the set at rest (the place has parted);
  - at weight --small, the greatest turn of the surface's own normal at a named point it moves at all (a turn that is large at a
    small weight is a jump of the arithmetic at a place that parts, not a turn of the skin).
It is a sum, not a draw: it says nothing of a px, judges nothing and calls nothing MET."""
import argparse, hashlib, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(HERE))
import glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--json', required=True)
ap.add_argument('--points-from', action='append', required=True); ap.add_argument('--small', type=float, default=0.01); ap.add_argument('--out', required=True)
g = ap.parse_args()
ang = lambda u, v: np.degrees(np.arccos(np.clip((u * v).sum(1), -1, 1)))
J, B_ = glbio.load(g.head); mi, pr = glbio.mesh(J, B_, 'head'); names = (J['meshes'][mi].get('extras') or {}).get('targetNames') or []
P0 = glbio.acc(J, B_, pr['attributes']['POSITION']).astype(float); N0 = glbio.acc(J, B_, pr['attributes']['NORMAL']).astype(float)
T = glbio.acc(J, B_, pr['indices']).reshape(-1, 3).astype(int)
own = json.load(open(g.json))['fit']['linings']['trianglesThatOwnTexels']; TS = T[:own]
used = np.zeros(len(P0), bool); used[TS.ravel()] = True
skin = used & (np.linalg.norm(N0, axis=1) > 1e-6); mm = P0 * 1000
pts = np.array(sorted({int(p['point']) for r in g.points_from for p in json.load(open(r))['the20PointsWithMostFramesFurtherOffOnB']})); assert skin[pts].all()
def place(P):
    _, w = np.unique(np.round(P / 1e-6).astype(np.int64), axis=0, return_inverse=True); return w.ravel()
def sets(P):
    w = place(P); out = []
    for p in pts: out.append(frozenset(np.where((w == w[p]) & used)[0].tolist()))
    return out, w
S0, w0 = sets(P0); n0 = glbedit.normals(P0, TS)
fn = np.cross(P0[TS[:, 1]] - P0[TS[:, 0]], P0[TS[:, 2]] - P0[TS[:, 0]]); ln = np.linalg.norm(fn, axis=1)
accv = np.zeros((w0.max() + 1, 3)); accl = np.zeros(w0.max() + 1); cnt = np.zeros(w0.max() + 1, int)
for k in range(3): np.add.at(accv, w0[TS[:, k]], fn); np.add.at(accl, w0[TS[:, k]], ln); np.add.at(cnt, w0[TS[:, k]], 1)
ratio = np.linalg.norm(accv[w0[pts]], axis=1) / np.maximum(accl[w0[pts]], 1e-30)
r1 = lambda v: round(float(v), 1)
points = [dict(point=int(p), xMm=r1(mm[p, 0]), yMm=r1(mm[p, 1]), zMm=r1(mm[p, 2]), skinPointsAtItsPlaceAtRest=len(S0[j]), skinTrianglesRoundThatPlace=int(cnt[w0[p]]),
               sumOverLengthsAtRest=round(float(ratio[j]), 3), storedNormalFromTheSurfacesAtRestDeg=r1(ang(N0[p:p + 1] / np.linalg.norm(N0[p:p + 1]), n0[p:p + 1])[0])) for j, p in enumerate(pts)]
rows = []
for i, s in enumerate(names):
    d = glbio.acc(J, B_, pr['targets'][i]['POSITION']).astype(float)
    mv = np.linalg.norm(d[pts], axis=1) > 0
    if not mv.any(): rows.append(dict(shape=s, namedPointsItMovesAtAll=0)); continue
    S1, _ = sets(P0 + d); parted = sum(1 for j in range(len(pts)) if S1[j] != S0[j])
    ns = glbedit.normals(P0 + g.small * d, TS); n1 = glbedit.normals(P0 + d, TS); q = pts[mv]
    ts = ang(n0[q], ns[q]); t1 = ang(n0[q], n1[q])
    rows.append(dict(shape=s, namedPointsItMovesAtAll=int(mv.sum()), namedPointsWhosePlaceHasPartedAtWeight1=int(parted),
                     turnAtTheSmallWeightDeg=dict(greatest=r1(ts.max()), median=r1(np.median(ts)), pointsOver45=int((ts > 45).sum()), pointsOver10=int((ts > 10).sum())),
                     turnAtWeight1Deg=dict(greatest=r1(t1.max()), pointsOver45=int((t1 > 45).sum()))))
mvd = [r for r in rows if r['namedPointsItMovesAtAll']]
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/the_place_shared_at_rest_and_its_parting_at_named_points_shape_by_shape.py',
           firstLine='A SUM IN MEMORY; no head file made; one shape at a time, no face of a file; it calls nothing MET',
           head=dict(file=os.path.basename(g.head), sha256=hashlib.sha256(open(g.head, 'rb').read()).hexdigest()), pointsFrom=[os.path.basename(r) for r in g.points_from],
           smallWeight=g.small, namedPoints=len(pts), namedPointsThatShareTheirPlaceAtRest=sum(1 for p in points if p['skinPointsAtItsPlaceAtRest'] > 1),
           differentPlacesOfTheNamedPointsAtRest=len({int(w0[p]) for p in pts}),
           namedPointsWithSumOverLengthsUnderHalfAtRest=sum(1 for p in points if p['sumOverLengthsAtRest'] < 0.5),
           namedPointsWithSumOverLengthsUnderATenthAtRest=sum(1 for p in points if p['sumOverLengthsAtRest'] < 0.1),
           shapesThatMoveANamedPointAtAll=len(mvd), shapesUnderWhichANamedPointsPlacePartsAtWeight1=sum(1 for r in mvd if r['namedPointsWhosePlaceHasPartedAtWeight1']),
           shapesThatTurnANamedPointOver45AtTheSmallWeight=sum(1 for r in mvd if r['turnAtTheSmallWeightDeg']['pointsOver45']),
           shapesThatTurnANamedPointOver10AtTheSmallWeight=sum(1 for r in mvd if r['turnAtTheSmallWeightDeg']['pointsOver10']),
           points=points, shapes=rows)
json.dump(out, open(g.out, 'w'), indent=1)
print('named points', len(pts), 'shapes that move one at all', len(mvd))
