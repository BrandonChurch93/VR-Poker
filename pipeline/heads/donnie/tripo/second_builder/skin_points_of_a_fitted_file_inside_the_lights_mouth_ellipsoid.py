#!/usr/bin/env python3
"""skin_points_of_a_fitted_file_inside_the_lights_mouth_ellipsoid.py: a READER of one FITTED head file. It changes nothing, judges nothing.

    python3 -B second_builder/skin_points_of_a_fitted_file_inside_the_lights_mouth_ellipsoid.py --glb FITTED.glb
            --box cx,cy,cz,rx,ry,rz (metres, AS TYPED BY HAND from src/world/lights.ts MEN_SKIN_GRADE.donnie.mouthBox) [--out r.json]

A READ OF A FITTED FILE: it calls nothing MET. No still, no trace, no draw; it does not say what the page draws.
The light's file (not this builder's) keeps its skin grade and its felt lamp off the head's skin by the point's REST place:
d = (rest place - centre) / radii, the share kept off is 1 - smoothstep(0.75, 1.15, |d|). This reader takes that rule AS READ BY
EYE from the light's file and the box's six numbers from the command line; it does not open the light's file and cannot say the
rule is the one the page runs. For the head's draw's skin as handed to the fit (mark _PART 0), at REST (no shape laid on):
  - points with |d| under 0.75 (wholly off), from 0.75 to 1.15 (in part), over 1.15 (on), in all and by |x| in bands of 12 mm;
  - the same three counts for the skin's edge at the opening: skin points within 0.01 mm of a point of the fit's piece 5;
  - of those edge points, the one farthest out at each side (largest +x and largest -x): its rest place in mm and its |d|;
  - how many of the skin's points in each of the three groups carry an own colour (mean of three) under 0.5 and under 0.9."""
import argparse, hashlib, json, os, sys
import numpy as np
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); UP = os.path.dirname(HERE); sys.path.insert(0, UP); sys.dont_write_bytecode = True
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--box', required=True); ap.add_argument('--out'); a = ap.parse_args()
box = [float(x) for x in a.box.split(',')]; assert len(box) == 6
J, B = glbio.load(a.glb); M = glbio.read_mesh(J, B, 'head'); assert 'part' in M, "the head's draw carries no _PART: not a fitted file"
P = M['P']; c = np.asarray(M['C'], float)[:, :3].mean(1); part = np.round(np.asarray(M['part'], float).reshape(len(c), -1)[:, 0]).astype(int)
d = np.linalg.norm((P - np.array(box[:3])) / np.array(box[3:]), axis=1)
grp = np.where(d < 0.75, 0, np.where(d <= 1.15, 1, 2)); names = ['whollyOffUnder0p75', 'inPart0p75To1p15', 'onOver1p15']
skin = part == 0
def counts(k): return {names[g]: int((k & (grp == g)).sum()) for g in range(3)}
ax = np.abs(P[:, 0]) * 1000.0
bands = {('%d to %d mm' % (lo, lo + 12)): counts(skin & (ax >= lo) & (ax < lo + 12)) for lo in (0, 12, 24, 36)}
bands['48 mm and over'] = counts(skin & (ax >= 48))
five = np.nonzero(part == 5)[0]; edge = np.zeros(len(P), bool)
if len(five):
    dist, _ = cKDTree(P[five]).query(P[skin]); edge[np.nonzero(skin)[0][dist * 1000.0 <= 0.01]] = True
ends = {}
if edge.any():
    e = np.nonzero(edge)[0]
    for nm, i in (('largestPlusX', e[P[e, 0].argmax()]), ('largestMinusX', e[P[e, 0].argmin()])):
        ends[nm] = dict(point=int(i), restPlaceMm=[round(float(v) * 1000.0, 1) for v in P[i]], d=round(float(d[i]), 3))
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/skin_points_of_a_fitted_file_inside_the_lights_mouth_ellipsoid.py',
           firstLine='A READ OF A FITTED FILE: it calls nothing MET. The rule and the box are typed by hand from the light\'s file.',
           head=dict(file=os.path.basename(a.glb), sha256=hashlib.sha256(open(a.glb, 'rb').read()).hexdigest()), boxAsTyped=box,
           skinPoints=int(skin.sum()), skin=counts(skin), skinByAbsX=bands, skinsEdgeAtTheOpening=dict(points=int(edge.sum()), **counts(edge)), edgesEnds=ends,
           ownColour={names[g]: dict(under0p5=int((skin & (grp == g) & (c < 0.5)).sum()), under0p9=int((skin & (grp == g) & (c < 0.9)).sum())) for g in range(3)})
print(json.dumps(out, indent=1))
if a.out: open(a.out, 'w').write(json.dumps(out, indent=1) + '\n')
