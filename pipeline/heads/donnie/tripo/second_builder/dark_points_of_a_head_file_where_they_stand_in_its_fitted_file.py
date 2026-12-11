#!/usr/bin/env python3
"""dark_points_of_a_head_file_where_they_stand_in_its_fitted_file.py: a READER of two files. It changes nothing and judges nothing.

    python3 -B second_builder/dark_points_of_a_head_file_where_they_stand_in_its_fitted_file.py --glb HEAD.glb --fitted FITTED.glb [--out r.json]

A READ THAT TAKES IN A FITTED FILE: it calls nothing MET and is not laid beside a read of a head file not fitted alone.
HEAD.glb's head draw: the points whose own colour (COLOR_0, mean of red, green, blue) reads under 0.1, split by whether a
row with texels uses them (rows of the head's json: lining rows are those from `liningFrom` on, where the json names it; else
all dark points are one group). For each such point: the nearest point of FITTED.glb's head draw at rest (scipy cKDTree), how far
(mm), that point's mark _PART and its own colour. Written: how many have a fitted point within 0.01 mm, their marks, and how
many of those read under 0.1 there, 0.1 to under 0.9, 0.9 or over. No still, no draw. It does not say what the page draws."""
import argparse, hashlib, json, os, sys
import numpy as np
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); UP = os.path.dirname(HERE); sys.path.insert(0, UP); sys.dont_write_bytecode = True
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--fitted', required=True); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
col = lambda M: np.asarray(M['C'], float)[:, :3].mean(axis=1)
J, B = glbio.load(a.glb); M = glbio.read_mesh(J, B, 'head'); c = col(M); P = np.asarray(M['P'], float)
J2, B2 = glbio.load(a.fitted); F = glbio.read_mesh(J2, B2, 'head'); assert 'part' in F, 'not a fitted file'
c2 = col(F); P2 = np.asarray(F['P'], float); part = np.round(np.asarray(F['part'], float).reshape(len(c2), -1)[:, 0]).astype(int)
dark = np.where(c < 0.1)[0]; d, j = cKDTree(P2).query(P[dark]); d = d * 1000.0; near = d <= 0.01
by = {}
for p in sorted(set(part[j[near]].tolist())):
    m = near & (part[j] == p); cc = c2[j[m]]
    by[str(p)] = dict(points=int(m.sum()), under0p1There=int((cc < 0.1).sum()), from0p1ToUnder0p9There=int(((cc >= 0.1) & (cc < 0.9)).sum()), at0p9OrOverThere=int((cc >= 0.9).sum()))
far = d[~near]
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/dark_points_of_a_head_file_where_they_stand_in_its_fitted_file.py', firstLine='A READ THAT TAKES IN A FITTED FILE: it calls nothing MET.',
           head=dict(file=a.glb, sha256=sha(a.glb), points=int(len(c))), fitted=dict(file=a.fitted, sha256=sha(a.fitted), points=int(len(c2))),
           darkPointsOfTheHeadFile=int(len(dark)), withAFittedPointWithin0p01Mm=int(near.sum()), ofThoseByTheFittedPointsMark=by,
           withNone=int((~near).sum()), theNearestFittedPointOfThoseWithNoneMm=(dict(least=round(float(far.min()), 2), median=round(float(np.median(far)), 2), most=round(float(far.max()), 2)) if len(far) else None))
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
print(json.dumps({k: v for k, v in out.items() if k not in ('tool', 'head', 'fitted')})[:900])
