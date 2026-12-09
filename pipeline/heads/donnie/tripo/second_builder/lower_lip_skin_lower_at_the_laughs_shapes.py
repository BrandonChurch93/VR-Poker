#!/usr/bin/env python3
"""lower_lip_skin_lower_at_the_laughs_shapes.py (second builder, trial f1, B4789 (3)): a TRIAL tool. In a copy of a head file the
outer skin of the lower lip, from its most forward line down to the fold over the chin, stands lower when the shapes
mouthLowerDownLeft and mouthLowerDownRight are laid: the lip is taller at the laugh. It writes POSITION rows of those two shapes
of the mesh "head" alone, y alone, in place.

    python3 -B second_builder/lower_lip_skin_lower_at_the_laughs_shapes.py --in IN.glb --out OUT.glb --mm 3.0 --report r.json

Rows (all fixed here, written before the first draw): rest place |x| <= 28 mm, y from -122 to -94 mm, z >= 18 mm; rest normal's
z >= 0.25 (the skin that faces front); where the file holds _PART, part 0 alone. Every row that stands at the same rest place as
such a row is taken with it. Step, down, in mm, with both shapes at 1: MM * up(y) * down(y) * side(x), where up rises smoothly
from 0 at y -96 to 1 at y -104.5, down falls smoothly from 1 at y -107 to 0 at y -122, side falls smoothly from 1 at |x| 16 to 0
at |x| 28 (smoothly: 3t^2 - 2t^3). The step is shared between the two shapes by the lengths of the rows they already hold there
(left's share = |left| / (|left| + |right|)). A row a shape does not already hold is NOT written for that shape and is counted.
No rest place, no normal, no paint coordinate, no texel, no triangle, no other shape, no other mesh; the file's length does not
change. The report says, for the triangles that hold a written row, the largest turn of a triangle's face and the smallest
ratio of its area, out against in, with both shapes at 1; and the same for those of them whose three rows all face front (a
row that faces back is written only as the twin of a row that faces front). It never writes IN. numpy; glbio.py.
"""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--in', dest='inp', required=True); ap.add_argument('--out', required=True); ap.add_argument('--mm', type=float, required=True); ap.add_argument('--report', required=True); a = ap.parse_args()
assert os.path.abspath(a.out) != os.path.abspath(a.inp), 'OUT is IN'; sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
J, B = glbio.load(a.inp); nd = [n for n in J['nodes'] if n.get('name') == 'head'][0]; m = J['meshes'][nd['mesh']]; p = m['primitives'][0]; tn = m['extras']['targetNames']; n0 = os.path.getsize(a.inp)
P = glbio.acc(J, B, p['attributes']['POSITION']).astype(float) * 1000; N = glbio.acc(J, B, p['attributes']['NORMAL']).astype(float); I = glbio.acc(J, B, p['indices']).reshape(-1, 3).astype(int)
part = glbio.acc(J, B, p['attributes']['_PART']).ravel() if '_PART' in p['attributes'] else None
sm = lambda t: (lambda u: u * u * (3 - 2 * u))(np.clip(t, 0, 1))
up = sm((-96.0 - P[:, 1]) / 8.5); dn = 1 - sm((-107.0 - P[:, 1]) / 15.0); side = 1 - sm((np.abs(P[:, 0]) - 16.0) / 12.0); step = a.mm * up * dn * side
own = (np.abs(P[:, 0]) <= 28) & (P[:, 1] > -122) & (P[:, 1] < -94) & (P[:, 2] >= 18) & (N[:, 2] >= 0.25) & (part == 0 if part is not None else True) & (step > 0)
key = {}; [key.setdefault(P[i].tobytes(), []).append(i) for i in range(len(P))]; rows = sorted({int(j) for i in np.where(own)[0] for j in key[P[i].tobytes()]}); twinsTaken = len(rows) - int(own.sum())
ids = {k: p['targets'][tn.index(k)]['POSITION'] for k in ('mouthLowerDownLeft', 'mouthLowerDownRight')}; T = {k: glbio.acc(J, B, i).astype(float) * 1000 for k, i in ids.items()}
lenL = np.linalg.norm(T['mouthLowerDownLeft'], axis=1); lenR = np.linalg.norm(T['mouthLowerDownRight'], axis=1); tot = lenL + lenR; share = {'mouthLowerDownLeft': np.where(tot > 0, lenL / np.where(tot > 0, tot, 1), 0), 'mouthLowerDownRight': np.where(tot > 0, lenR / np.where(tot > 0, tot, 1), 0)}
CT = {5121: 'u1', 5123: '<u2', 5125: '<u4'}; written = {}; notHeld = {}; T2 = {k: v.copy() for k, v in T.items()}
for k, ai in ids.items():
    ac = J['accessors'][ai]; s = ac['sparse']; assert 'bufferView' not in ac and ac['componentType'] == 5126 and ac['type'] == 'VEC3', 'not a sparse float row'
    vi = J['bufferViews'][s['indices']['bufferView']]; vv = J['bufferViews'][s['values']['bufferView']]; io = vi.get('byteOffset', 0) + s['indices'].get('byteOffset', 0); vo = vv.get('byteOffset', 0) + s['values'].get('byteOffset', 0)
    idx = np.frombuffer(bytes(B[io:io + s['count'] * np.dtype(CT[s['indices']['componentType']]).itemsize]), CT[s['indices']['componentType']]).astype(int); at = {int(r): n for n, r in enumerate(idx)}; w = 0; nh = 0
    for r in rows:
        d = step[r] * share[k][r]
        if d <= 0: continue
        if r not in at: nh += 1; continue
        v = np.frombuffer(bytes(B[vo + at[r] * 12:vo + at[r] * 12 + 12]), '<f4').copy(); v[1] = np.float32(v[1] - d / 1000.0); B[vo + at[r] * 12:vo + at[r] * 12 + 12] = v.tobytes(); T2[k][r, 1] = float(v[1]) * 1000; w += 1
    written[k] = w; notHeld[k] = nh
    if 'min' in ac or 'max' in ac:
        full = glbio.acc(J, B, ai); ac['min'] = [float(x) for x in full.min(0)]; ac['max'] = [float(x) for x in full.max(0)]
glbio.save(a.out, J, B)
both = lambda TT: P + TT['mouthLowerDownLeft'] + TT['mouthLowerDownRight']; A0, A1 = both(T), both(T2); moved = np.abs(A1 - A0).max(1); tri = np.where((moved[I] > 0).any(1))[0]
fn = lambda Q: np.cross(Q[I[tri, 1]] - Q[I[tri, 0]], Q[I[tri, 2]] - Q[I[tri, 0]]); f0, f1 = fn(A0), fn(A1); l0, l1 = np.linalg.norm(f0, axis=1), np.linalg.norm(f1, axis=1); ok = (l0 > 1e-9) & (l1 > 1e-9)
turn = np.degrees(np.arccos(np.clip((f0[ok] * f1[ok]).sum(1) / (l0[ok] * l1[ok]), -1, 1))); ratio = l1[ok] / l0[ok]; front = (N[I[tri][ok], 2] >= 0.25).all(1)
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(['git', '-C', here, *c], capture_output=True, text=True).stdout.strip()
mid = sorted([r for r in rows if abs(P[r, 0]) < 4], key=lambda r: -P[r, 1])
rep = dict(tool='pipeline/heads/donnie/tripo/second_builder/lower_lip_skin_lower_at_the_laughs_shapes.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), landed=False, mm=a.mm,
           **{'in': dict(file=os.path.basename(a.inp), sha256=sha(a.inp), bytes=n0)}, out=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)), holdsPart=part is not None,
           rowsTaken=len(rows), ofThemTwinsTakenWithARow=twinsTaken, rowsWritten=written, rowsAShapeDidNotHoldAndSoNotWritten=notHeld, largestStepMmWithBothShapesAt1=round(float(moved.max()), 3), rowsMovedWithBothShapesAt1=int((moved > 0).sum()),
           trianglesThatHoldAWrittenRow=int(len(tri)), largestTurnOfATrianglesFaceDeg=round(float(turn.max()), 1) if len(turn) else None, smallestRatioOfATrianglesArea=round(float(ratio.min()), 3) if len(ratio) else None,
           ofThemTrianglesWhoseThreeRowsAllFaceFront=int(front.sum()), largestTurnAmongThoseDeg=round(float(turn[front].max()), 1) if front.any() else None, smallestRatioOfAreaAmongThose=round(float(ratio[front].min()), 3) if front.any() else None,
           middleRowsStepMm=[dict(row=int(r), restYmm=round(float(P[r, 1]), 1), restZmm=round(float(P[r, 2]), 1), stepDownMm=round(float(moved[r]), 2)) for r in mid],
           checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').split('\n') if l.strip()])))
json.dump(rep, open(a.report, 'w'), indent=1, allow_nan=False)
print('mm', a.mm, 'rows taken', len(rows), 'twins', twinsTaken, 'written', written, 'not held', notHeld, 'largest step', rep['largestStepMmWithBothShapesAt1'], 'triangles', len(tri), 'largest turn deg', rep['largestTurnOfATrianglesFaceDeg'], 'smallest area ratio', rep['smallestRatioOfATrianglesArea'], '| all-front triangles', rep['ofThemTrianglesWhoseThreeRowsAllFaceFront'], 'turn', rep['largestTurnAmongThoseDeg'], 'ratio', rep['smallestRatioOfAreaAmongThose'], '| out', rep['out']['sha256'][:8], rep['out']['bytes'], 'B; in', n0, 'B')
