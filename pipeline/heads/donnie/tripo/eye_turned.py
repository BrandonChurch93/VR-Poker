#!/usr/bin/env python3
"""eye_turned.py: triangles of draw 'head' round the eyes that turn over, in a head file and between two head files (reads only; numpy, glbedit).

    python3 eye_turned.py --named NAMED.glb --trial TRIAL.glb [--out r.json]

WHY: B1824 (1): a lid mend lands only with "no torn or turned triangle by the head's own rule".
The eyes' box (mm, the file's own frame at its root's step): |x| < 70, -20 < y < 25, z > -25, by each triangle's middle at rest.
WHAT IT READS, for NAMED and for TRIAL:
  turnedOverAndTheirMm2AtRest   the head's own rule (shapes.test.mjs, turnedUnderTheLip): at each eye shape at 1 on both sides, and at the
                                cards look's four shapes (eyeLookDown 0.9, eyeLookInLeft 0.3442, eyeLookInRight 0.3899), the triangles whose
                                normal stands against their own normal at the same file's rest: their count and their area at rest in mm2.
  againstTheirPointsNormals     triangles at rest whose normal stands against the sum of their three points' stored normals.
And between the two files (same triangles, same order, else it stops):
  turnedFromNamedToTrial        triangles whose rest normal in TRIAL stands against their rest normal in NAMED: row, points, area before
                                and after in mm2, the angle between, and the z of each unit normal.
What it does not say: how an eye looks, or whether a turned triangle is seen from any camera.
"""
import argparse, json, os, sys, hashlib
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--named', required=True); ap.add_argument('--trial', required=True); ap.add_argument('--out', default=''); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
FACES = ('eyeBlink', 'eyeLookDown', 'eyeLookUp', 'eyeLookIn', 'eyeLookOut', 'eyeSquint', 'eyeWide')
CARDS = (('eyeLookDownLeft', 0.9), ('eyeLookInLeft', 0.3442), ('eyeLookDownRight', 0.9), ('eyeLookInRight', 0.3899))
def load(f):
    J, B = glbedit.load(f); m = glbedit.read(J, B, 'head')
    return np.asarray(m['P'], float) * 1000, np.asarray(m['T']).reshape(-1, 3), list(m['names']), np.asarray(m['S'], float) * 1000, np.asarray(m['N'], float)
def one(f):
    P, T, names, S, N = load(f); c = P[T].mean(1); tri = np.nonzero((np.abs(c[:, 0]) < 70) & (c[:, 1] > -20) & (c[:, 1] < 25) & (c[:, 2] > -25))[0]
    fn = lambda Q: np.cross(Q[T[tri]][:, 1] - Q[T[tri]][:, 0], Q[T[tri]][:, 2] - Q[T[tri]][:, 0]); n0 = fn(P); r = {}
    def row(Q): tu = (n0 * fn(Q)).sum(1) < 0; return [int(tu.sum()), round(float(np.linalg.norm(n0[tu], axis=1).sum() / 2), 2)]
    for face in FACES:
        Q = P.copy()
        for sd in ('Left', 'Right'):
            if face + sd in names: Q += S[names.index(face + sd)]
        r[face + ' 1'] = row(Q)
    Q = P.copy()
    for k, v in CARDS: Q += v * S[names.index(k)]
    r["the cards look's shapes"] = row(Q)
    return dict(file=os.path.basename(f), sha256=sha(f), trianglesInTheEyesBox=int(len(tri)), turnedOverAndTheirMm2AtRest=r, againstTheirPointsNormals=int(((n0 * N[T[tri]].sum(1)).sum(1) < 0).sum())), (P, T, tri, n0)
rn, (Pn, Tn, trn, n0n) = one(a.named); rt, (Pt, Tt, trt, n0t) = one(a.trial)
if Tn.shape != Tt.shape or (Tn != Tt).any(): sys.exit('the two files do not carry the same triangles in the same order')
fa = lambda P: np.cross(P[Tn][:, 1] - P[Tn][:, 0], P[Tn][:, 2] - P[Tn][:, 0]); A, Bn = fa(Pn), fa(Pt); tu = np.nonzero((A * Bn).sum(1) < 0)[0]; rows = []
for i in tu:
    la, lb = np.linalg.norm(A[i]), np.linalg.norm(Bn[i])
    rows.append(dict(row=int(i), points=[int(v) for v in Tn[i]], mm2Before=round(float(la / 2), 2), mm2After=round(float(lb / 2), 2), angleD=round(float(np.degrees(np.arccos(np.clip((A[i] * Bn[i]).sum() / max(la * lb, 1e-12), -1, 1)))), 1), unitNormalZBefore=round(float(A[i][2] / max(la, 1e-12)), 2), unitNormalZAfter=round(float(Bn[i][2] / max(lb, 1e-12)), 2)))
out = dict(tool='pipeline/heads/donnie/tripo/eye_turned.py', named=rn, trial=rt, pointsMoved=int((np.abs(Pn - Pt).max(1) > 1e-6).sum()), turnedFromNamedToTrial=rows)
print(json.dumps(out))
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
