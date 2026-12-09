#!/usr/bin/env python3
"""loop_points_onto_a_line_in_one_shape.py: a TRIAL tool (B5443 (2)); it lands nothing and judges nothing.
In ONE shape (--shape) the y of the points --between is lowered so that at ONE face (the laugh's peak unless --face) they stand on
the straight line, in the face's x and y, between the two points --ends, which keep their rows. Points at one rest place move as
one. A point that would have to be raised stops the tool. Only that shape's y rows are changed; rest points, normals, triangles
and every other shape are written as they were (glbedit.replace, lip_edge_level.py's way for a draw of these five attributes).

    python3 -B loop_points_onto_a_line_in_one_shape.py --glb IN.glb --out /dev/shm/OUT.glb --shape mouthLowerDownLeft \
        --ends 3215,2918 --between 3068,2996 [--loop 3383,3215,3068,2996,2918,2720] [--report R.json]

In the head's own frame, mm, y up, x to his left (the picture's right from the seat). --loop: points whose y steps at the face are
printed before and after, in the order given."""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import glbedit, glbio
PEAK = {"jawOpen": 0.6, "mouthSmileLeft": 1, "mouthSmileRight": 1, "cheekSquintLeft": 0.75, "cheekSquintRight": 0.75, "mouthLowerDownLeft": 1, "mouthLowerDownRight": 1, "mouthUpperUpLeft": 0.25, "mouthUpperUpRight": 0.25, "browOuterUpLeft": 0.34, "browOuterUpRight": 0.38, "browInnerUp": 0.36}
ap = argparse.ArgumentParser()
ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); ap.add_argument('--shape', required=True)
ap.add_argument('--ends', required=True); ap.add_argument('--between', required=True); ap.add_argument('--loop', default='')
ap.add_argument('--face', default=json.dumps(PEAK)); ap.add_argument('--report', default='')
a = ap.parse_args()
for p in (a.glb, a.out): assert '/references/' not in os.path.abspath(p)
assert '/dev/shm/' in os.path.abspath(a.out) or '/tmp/' in os.path.abspath(a.out), 'a trial is written to scratch alone'
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); face = json.loads(a.face); u = 1000.0
ends = [int(v) for v in a.ends.split(',')]; btw = [int(v) for v in a.between.split(',')]; loop = [int(v) for v in a.loop.split(',')] if a.loop else ends[:1] + btw + ends[1:]
J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); names = list(m['names']); mi_, pr_ = glbio.mesh(J, B, 'head')
if not set(pr_['attributes']) <= {'POSITION', 'NORMAL', 'TEXCOORD_0', 'COLOR_0', '_PART'}: raise SystemExit('a draw with rows glbedit does not write: not this tool')
P = np.asarray(m['P'], np.float64) * u; S = np.asarray(m['S'], np.float64).copy(); k = names.index(a.shape); w = face.get(a.shape, 0)
assert abs(w) > 1e-6, 'the face does not set ' + a.shape
at = lambda SS: P + sum(face[n] * SS[names.index(n)] * u for n in face if n in names)
F = at(S); A, D = ends; assert abs(F[D][0] - F[A][0]) > 1e-6
steps = lambda X: [round(float(X[loop[i + 1]][1] - X[loop[i]][1]), 2) for i in range(len(loop) - 1)]
moved = {}
for b in btw:
    target = F[A][1] + (F[D][1] - F[A][1]) * (F[b][0] - F[A][0]) / (F[D][0] - F[A][0]); d = float(target - F[b][1])
    if d > 1e-4: raise SystemExit('point %d would be raised by %.4f mm: not done' % (b, d))
    d = min(d, 0.0)                                            # a point that stands on the line already (within 0.0001 mm) is left where it is
    tw = np.nonzero(np.abs(P - P[b]).max(1) < 1e-6)[0]
    S[k][tw, 1] += d / w / u
    moved[str(b)] = dict(yAtTheFaceBeforeMm=round(float(F[b][1]), 2), yOnTheLineMm=round(float(target), 2), loweredByMm=round(-d, 3), pointsAtItsRestPlace=[int(i) for i in tw])
m2 = dict(m); m2['S'] = S.astype(np.asarray(m['S']).dtype); J2, B2 = glbedit.replace(J, B, 'head', m2); glbedit.save(a.out, J2, B2)
J3, B3 = glbedit.load(a.out); m3 = glbedit.read(J3, B3, 'head'); S3 = np.asarray(m3['S'], np.float64); S0 = np.asarray(m['S'], np.float64)
F3 = np.asarray(m3['P'], np.float64) * u + sum(face[n] * S3[names.index(n)] * u for n in face if n in names); mv = F3 - F
ch = np.abs(S3[k] - S0[k]).max(1) > 0
mesh_n = lambda JJ: sum(JJ['accessors'][p['attributes']['POSITION']]['count'] for x in JJ['meshes'] for p in x['primitives'])
rep = dict(tool='pipeline/heads/donnie/tripo/second_builder/loop_points_onto_a_line_in_one_shape.py', says='a trial; it lands nothing', writtenBy='glbedit.replace: the draw made anew from its arrays',
           shape=a.shape, face=face, ends=ends, between=btw, moved=moved, **{'in': os.path.basename(a.glb)}, inSha256=sha(a.glb), inBytes=os.path.getsize(a.glb), out=a.out, outSha256=sha(a.out), outBytes=os.path.getsize(a.out),
           draws=sum(len(x['primitives']) for x in J3['meshes']), pointsOfAllDraws=int(mesh_n(J3)), loop=loop,
           loopYAtTheFaceBeforeMm=[round(float(F[i][1]), 2) for i in loop], loopYAtTheFaceAfterMm=[round(float(F3[i][1]), 2) for i in loop], loopXAtTheFaceMm=[round(float(F3[i][0]), 1) for i in loop],
           yStepsBeforeMm=steps(F), yStepsAfterMm=steps(F3), greatestStepAfterMm=max(abs(v) for v in steps(F3)),
           pointsChanged=int(ch.sum()), thePointsChanged=[int(i) for i in np.nonzero(ch)[0]], aPointRaisedMostMm=round(float(mv[:, 1].max()), 6), aPointLoweredMostMm=round(float(-mv[:, 1].min()), 3),
           changedXMostMm=round(float(np.abs(mv[:, 0]).max()), 6), changedZMostMm=round(float(np.abs(mv[:, 2]).max()), 6),
           restPointsApartMm=float(np.abs(np.asarray(m3['P']) - np.asarray(m['P'])).max() * u), normalsSame=bool(np.array_equal(np.asarray(m3['N']), np.asarray(m['N']))), trianglesSame=bool(np.array_equal(np.asarray(m3['T']), np.asarray(m['T']))),
           otherShapesMostApartMm=float(max(np.abs(S3[i] - S0[i]).max() for i in range(len(names)) if i != k) * u),
           otherDrawsBytesSame=all(bytes(glbedit.read(J3, B3, x['name'])['P']) == bytes(glbedit.read(J, B, x['name'])['P']) for x in J['meshes'] if x['name'] != 'head'))
print(json.dumps({q: rep[q] for q in ('inSha256', 'outSha256', 'outBytes', 'draws', 'pointsOfAllDraws', 'moved', 'yStepsBeforeMm', 'yStepsAfterMm', 'pointsChanged', 'aPointRaisedMostMm', 'changedXMostMm', 'changedZMostMm', 'restPointsApartMm', 'normalsSame', 'trianglesSame', 'otherShapesMostApartMm', 'otherDrawsBytesSame')}))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
