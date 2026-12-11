#!/usr/bin/env python3
"""named_points_of_a_head_file_at_their_place_in_its_fitted_file.py: a READER of two files. It changes nothing and judges nothing.

    python3 -B second_builder/named_points_of_a_head_file_at_their_place_in_its_fitted_file.py --glb HEAD.glb --fitted FITTED.glb --points 2867,2868 [--out r.json]

A READ THAT TAKES IN A FITTED FILE: it calls nothing MET and is not laid beside a read of a head file not fitted alone.
For each named point of HEAD.glb's head draw: its own colour (COLOR_0, mean of red, green, blue), how many points of HEAD.glb stand
within 0.01 mm of it at rest (itself counted), and every point of FITTED.glb's head draw within 0.01 mm of that place, each with its
mark _PART, its own colour and how many rows (triangles) of the fitted draw use it. No still, no draw. A place holds no name: the
reader cannot say which fitted point is the named point and which its neighbour at the same place; it says how many stand there."""
import argparse, hashlib, json, os, sys
import numpy as np
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); UP = os.path.dirname(HERE); sys.path.insert(0, UP); sys.dont_write_bytecode = True
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--fitted', required=True); ap.add_argument('--points', required=True); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
col = lambda M: np.asarray(M['C'], float)[:, :3].mean(axis=1)
J, B = glbio.load(a.glb); M = glbio.read_mesh(J, B, 'head'); c = col(M); P = np.asarray(M['P'], float)
J2, B2 = glbio.load(a.fitted); F = glbio.read_mesh(J2, B2, 'head'); assert 'part' in F, 'not a fitted file'
c2 = col(F); P2 = np.asarray(F['P'], float); part = np.round(np.asarray(F['part'], float).reshape(len(c2), -1)[:, 0]).astype(int)
uses = np.bincount(np.asarray(F['T']).ravel(), minlength=len(c2)); t1 = cKDTree(P); t2 = cKDTree(P2); R = 0.01 / 1000.0
rows = []
for i in [int(x) for x in a.points.split(',')]:
    there = t2.query_ball_point(P[i], R)
    rows.append(dict(point=i, ownColour=round(float(c[i]), 3), pointsOfTheHeadFileAtThatPlace=len(t1.query_ball_point(P[i], R)),
                     fittedPointsAtThatPlace=[dict(point=int(j), mark=int(part[j]), ownColour=round(float(c2[j]), 3), rowsThatUseIt=int(uses[j])) for j in sorted(there)]))
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/named_points_of_a_head_file_at_their_place_in_its_fitted_file.py', firstLine='A READ THAT TAKES IN A FITTED FILE: it calls nothing MET.',
           head=dict(file=a.glb, sha256=sha(a.glb)), fitted=dict(file=a.fitted, sha256=sha(a.fitted)), withinMm=0.01, points=rows)
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
for r in rows: print(r['point'], r['ownColour'], 'head file points there', r['pointsOfTheHeadFileAtThatPlace'], 'fitted:', json.dumps(r['fittedPointsAtThatPlace'])[:260])
