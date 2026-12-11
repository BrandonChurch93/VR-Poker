#!/usr/bin/env python3
"""named_points_of_a_head_file_sought_in_its_fitted_file_by_number_and_by_uv.py: a READER of two files. It changes nothing, judges
nothing.

    PYTHONPATH=. python3 -B second_builder/named_points_of_a_head_file_sought_in_its_fitted_file_by_number_and_by_uv.py \
        --glb HEAD.glb --fitted FITTED.glb --points 2867 [--out r.json]

A READ THAT TAKES IN A FITTED FILE: it calls nothing MET and is not laid beside a read of a head file not fitted alone.
For each named point of HEAD.glb's head draw and each other point of that draw within 0.01 mm of it at rest: how many rows
(triangles) of HEAD.glb use it; the fitted draw's point of the SAME NUMBER: whether its TEXCOORD_0 is the same (both parts within
1e-6), its mark _PART, how many fitted rows use it and how far it stands from the head file's point at rest (mm, and the step in
x, y, z); and every fitted point with the same TEXCOORD_0, by number, with the same. It also says in how many of the numbers from 0
up to the named point the fitted point of that number has the same TEXCOORD_0. A point's number and its uv are what the reader
goes by; it does not say which step of the fit moved a point. No still, no draw."""
import argparse, hashlib, json, os, sys
import numpy as np
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); UP = os.path.dirname(HERE); sys.path.insert(0, UP); sys.dont_write_bytecode = True
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--fitted', required=True)
ap.add_argument('--points', required=True); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
J, B = glbio.load(a.glb); M = glbio.read_mesh(J, B, 'head'); P = np.asarray(M['P'], float); U = np.asarray(M['UV'], float)
J2, B2 = glbio.load(a.fitted); F = glbio.read_mesh(J2, B2, 'head'); assert 'part' in F, 'not a fitted file'
P2 = np.asarray(F['P'], float); U2 = np.asarray(F['UV'], float)
part = np.round(np.asarray(F['part'], float).reshape(len(P2), -1)[:, 0]).astype(int)
uses = np.bincount(np.asarray(M['T']).ravel(), minlength=len(P)); uses2 = np.bincount(np.asarray(F['T']).ravel(), minlength=len(P2))
t1 = cKDTree(P); R = 0.01 / 1000.0; EPS = 1e-6
same_uv = lambda i, j: bool(np.all(np.abs(U[i] - U2[j]) <= EPS))
def fitted_row(i, j):
    d = (P2[j] - P[i]) * 1000.0
    return dict(point=int(j), mark=int(part[j]), sameUv=same_uv(i, j), rowsThatUseIt=int(uses2[j]), mmFromTheHeadFilesPoint=round(float(np.linalg.norm(d)), 3),
                stepMmXYZ=[round(float(x), 3) for x in d])
rows = []
for n in [int(x) for x in a.points.split(',')]:
    n_same = int(sum(1 for k in range(0, min(n, len(P2) - 1) + 1) if same_uv(k, k)))
    for i in sorted(t1.query_ball_point(P[n], R)):
        by_uv = [int(j) for j in np.nonzero(np.all(np.abs(U2 - U[i]) <= EPS, axis=1))[0]]
        rows.append(dict(named=n, point=int(i), rowsOfTheHeadFileThatUseIt=int(uses[i]),
                         fittedPointOfTheSameNumber=fitted_row(i, i) if i < len(P2) else None,
                         fittedPointsOfTheSameUv=[fitted_row(i, j) for j in by_uv],
                         **({'numbersFrom0ToTheNamedPoint': n + 1, 'ofThemWithTheSameUvAtTheSameNumber': n_same} if i == n else {})))
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/named_points_of_a_head_file_sought_in_its_fitted_file_by_number_and_by_uv.py',
           firstLine='A READ THAT TAKES IN A FITTED FILE: it calls nothing MET.',
           head=dict(file=a.glb, sha256=sha(a.glb), points=int(len(P)), rows=int(len(M['T']))),
           fitted=dict(file=a.fitted, sha256=sha(a.fitted), points=int(len(P2)), rows=int(len(F['T']))), withinMm=0.01, uvWithin=EPS, points=rows)
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
print(out['firstLine'])
for r in rows:
    s = r['fittedPointOfTheSameNumber']
    print(r['point'], 'rows', r['rowsOfTheHeadFileThatUseIt'], '| same number:', None if s is None else (s['sameUv'], s['mark'], s['rowsThatUseIt'], s['mmFromTheHeadFilesPoint']),
          '| same uv:', [(x['point'], x['mark'], x['rowsThatUseIt'], x['mmFromTheHeadFilesPoint']) for x in r['fittedPointsOfTheSameUv']][:6],
          '|', r.get('ofThemWithTheSameUvAtTheSameNumber', ''), r.get('numbersFrom0ToTheNamedPoint', ''))
