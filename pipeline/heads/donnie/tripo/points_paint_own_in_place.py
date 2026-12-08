#!/usr/bin/env python3
"""points_paint_own_in_place.py: named points of the head's draw are drawn in the picture's own colour again, IN PLACE (numpy).

    python3 points_paint_own_in_place.py --glb TIER.glb --points 2867,2868,2869,6494,6528 --out /tmp/OUT.glb [--report r.json]

WHY: older tools (corner_shade.py, points_shade_in_place.py, mouth_dark.py) darkened points near the mouth by COLOR_0 so that skin folded
into the mouth was drawn as the mouth's inside. Where such a point is skin that shows outside the opening, it is drawn near black beside
the opening. This sets COLOR_0 of the named points back to 1, 1, 1 (the picture's colour alone is drawn).
It writes those values into the file's own COLOR_0 accessor, in place: the file keeps its length, its points, its rows and every other
byte (glbedit writes the draw again and does not carry the hair's _FLOW rows of rough; this does not touch them).
No place, normal, shape, triangle, texel or other draw is changed. The report says each point's colour before and after, its place at rest
and the rows that use it; it reads the file again and says how many bytes differ and that every other array of every draw is the same.
"""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--points', required=True); ap.add_argument('--out', required=True); ap.add_argument('--report'); a = ap.parse_args()
assert '/references/' not in os.path.abspath(a.glb)
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); pts = [int(v) for v in a.points.split(',')]
J, B = glbio.load(a.glb); B = bytearray(B); raw0 = open(a.glb, 'rb').read(); mi, pr = glbio.mesh(J, B, 'head'); at = pr['attributes']; ca = J['accessors'][at['COLOR_0']]
assert ca.get('normalized') and ca['componentType'] == 5123 and 'sparse' not in ca, 'COLOR_0 is not the 16-bit form'
P = glbio.acc(J, B, at['POSITION']).astype(np.float64); T = glbio.acc(J, B, pr['indices']).reshape(-1, 3).astype(np.int64); C = np.array(glbio.acc(J, B, at['COLOR_0'])).copy(); C0 = C.copy()
assert max(pts) < len(P) and min(pts) >= 0, 'a named point is not in the draw'
C[pts, :3] = 65535; glbio.put(J, B, at['COLOR_0'], C); glbio.save(a.out, J, B); mm = 1000.0 if np.abs(P).max() < 5 else 1.0
raw1 = open(a.out, 'rb').read(); J2, B2 = glbio.load(a.out); same = True
for i in range(len(J['accessors'])):
    if i == at['COLOR_0'] or 'bufferView' not in J['accessors'][i] or 'sparse' in J['accessors'][i]: continue
    same = same and np.array_equal(glbio.acc(J, B, i), glbio.acc(J2, B2, i))
C2 = np.array(glbio.acc(J2, B2, at['COLOR_0'])); others = np.setdiff1d(np.arange(len(P)), pts)
rep = dict(tool='pipeline/heads/donnie/tripo/points_paint_own_in_place.py', read=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=len(raw0)), wrote=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=len(raw1)),
           points=[dict(point=p, atRestMm=[round(float(v) * mm, 2) for v in P[p]], colourBefore=[round(float(v) / 65535.0, 4) for v in C0[p, :3]], colourAfter=[round(float(v) / 65535.0, 4) for v in C2[p, :3]],
                        rowsThatUseIt=[int(r) for r in np.nonzero((T == p).any(1))[0]]) for p in pts],
           bytesThatDiffer=(int(sum(x != y for x, y in zip(raw0, raw1))) if len(raw0) == len(raw1) else None), otherPointsColourSame=bool(np.array_equal(C2[others], C0[others])), everyOtherPlainArrayOfTheFileSame=bool(same), pointsAdded=0, rowsAdded=0)
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps(rep))
