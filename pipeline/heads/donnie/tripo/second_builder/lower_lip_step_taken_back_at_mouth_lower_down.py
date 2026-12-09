#!/usr/bin/env python3
"""lower_lip_step_taken_back_at_mouth_lower_down.py (second builder, trial h1's second kind, B4934): a TRIAL tool. In a copy of a
head file whose lower lip's top was stepped up at the shapes mouthSmileLeft and mouthSmileRight
(lower_lip_top_up_at_the_smiles_shapes.py), the same step is taken back at the shapes mouthLowerDownLeft and mouthLowerDownRight,
so that with all four shapes laid whole (the laugh's peak) the lip's top stands where the base file has it. It writes POSITION
rows of those two shapes of the mesh "head" alone, y alone, in place.

    python3 -B second_builder/lower_lip_step_taken_back_at_mouth_lower_down.py --base BASE.glb --in IN.glb --out OUT.glb --report r.json

BASE is the file the step was laid on, IN the file that holds the step; the two must hold the same points and triangles on the
draw head (the tool stops if not). THE STEP of a row = (IN's y less BASE's y in mouthSmileLeft) + (the same in mouthSmileRight):
what the row stands higher with both smile shapes laid whole. Rows whose step is 0 are not touched.
THE BACK-STEP: each of mouthLowerDownLeft and mouthLowerDownRight takes -step * share in y, the share by the lengths of the rows
the two shapes already hold there in IN (half and half where both hold a row of no length; all to the one that holds a row where
the other holds none). A row neither shape holds is NOT written and is counted: there the laugh's peak keeps the step.
No rest place, no normal, no paint coordinate, no texel, no triangle, no other shape, no other mesh; the file's length does not
change. The report gives, for the rows with a step: what is left of the step in mm with smile and lowerDown laid at 1 and 1 (the
laugh's peak), at 0.75 and 0.40 (the carried hold) and at 0.74 and 0 (the page's closed smile), and at 0 and 1 (no face of
Donnie's lays that: said, not judged); and for the triangles that hold a written row the largest turn of a face and the smallest
ratio of its area at 0.75 and 0.40 and at 0 and 1, against BASE at the same weights. It never writes BASE or IN. numpy; glbio.py."""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--base', required=True); ap.add_argument('--in', dest='inp', required=True); ap.add_argument('--out', required=True); ap.add_argument('--report', required=True); a = ap.parse_args()
assert os.path.abspath(a.out) not in (os.path.abspath(a.inp), os.path.abspath(a.base)), 'OUT is IN or BASE'; sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
KS = ('mouthSmileLeft', 'mouthSmileRight'); KL = ('mouthLowerDownLeft', 'mouthLowerDownRight')
def head(path):
    J, B = glbio.load(path); nd = [n for n in J['nodes'] if n.get('name') == 'head'][0]; m = J['meshes'][nd['mesh']]; p = m['primitives'][0]; tn = m['extras']['targetNames']
    return J, B, p, tn
Jb, Bb, pb, tnb = head(a.base); J, B, p, tn = head(a.inp); n0 = os.path.getsize(a.inp); assert tn == tnb, 'the two files do not hold the same shapes'
P = glbio.acc(J, B, p['attributes']['POSITION']).astype(float) * 1000; I = glbio.acc(J, B, p['indices']).reshape(-1, 3).astype(int)
assert (glbio.acc(Jb, Bb, pb['attributes']['POSITION']) == glbio.acc(J, B, p['attributes']['POSITION'])).all() and (glbio.acc(Jb, Bb, pb['indices']) == glbio.acc(J, B, p['indices'])).all(), 'the two files do not hold the same points and triangles'
rd = lambda JJ, BB, pp, k: glbio.acc(JJ, BB, pp['targets'][tn.index(k)]['POSITION']).astype(float) * 1000
T0 = {k: rd(Jb, Bb, pb, k) for k in KS + KL}; T1 = {k: rd(J, B, p, k) for k in KS + KL}
assert all((T0[k] == T1[k]).all() for k in KL), 'IN already differs from BASE at mouthLowerDown'
assert all((T0[k][:, [0, 2]] == T1[k][:, [0, 2]]).all() for k in KS), 'IN differs from BASE in x or z at mouthSmile'
step = sum(T1[k][:, 1] - T0[k][:, 1] for k in KS); rows = [int(r) for r in np.where(step != 0)[0]]; assert rows, 'no row holds a step'
CT = {5121: 'u1', 5123: '<u2', 5125: '<u4'}; where = {}; off = {}
for k in KL:
    ai = p['targets'][tn.index(k)]['POSITION']; ac = J['accessors'][ai]; s = ac['sparse']; assert 'bufferView' not in ac and ac['componentType'] == 5126 and ac['type'] == 'VEC3', 'not a sparse float row'
    vi = J['bufferViews'][s['indices']['bufferView']]; vv = J['bufferViews'][s['values']['bufferView']]; io = vi.get('byteOffset', 0) + s['indices'].get('byteOffset', 0); off[k] = vv.get('byteOffset', 0) + s['values'].get('byteOffset', 0)
    idx = np.frombuffer(bytes(B[io:io + s['count'] * np.dtype(CT[s['indices']['componentType']]).itemsize]), CT[s['indices']['componentType']]).astype(int); where[k] = {int(r): n for n, r in enumerate(idx)}
ln = {k: np.linalg.norm(T1[k], axis=1) for k in KL}; written = {k: 0 for k in KL}; neither = 0; one = 0; T2 = {k: v.copy() for k, v in T1.items()}
for r in rows:
    h = [k for k in KL if r in where[k]]
    if not h: neither += 1; continue
    if len(h) == 1: sh = {h[0]: 1.0}; one += 1
    else:
        tot = ln[KL[0]][r] + ln[KL[1]][r]; sh = {k: (ln[k][r] / tot if tot > 0 else 0.5) for k in KL}
    for k, s_ in sh.items():
        d = -step[r] * s_
        if d == 0: continue
        o = off[k] + where[k][r] * 12; v = np.frombuffer(bytes(B[o:o + 12]), '<f4').copy(); v[1] = np.float32(v[1] + d / 1000.0); B[o:o + 12] = v.tobytes(); T2[k][r, 1] = float(v[1]) * 1000; written[k] += 1
for k in KL:
    ac = J['accessors'][p['targets'][tn.index(k)]['POSITION']]
    if 'min' in ac or 'max' in ac:
        full = glbio.acc(J, B, p['targets'][tn.index(k)]['POSITION']); ac['min'] = [float(x) for x in full.min(0)]; ac['max'] = [float(x) for x in full.max(0)]
glbio.save(a.out, J, B)
at = lambda TT, ws, wl: P + ws * (TT[KS[0]] + TT[KS[1]]) + wl * (TT[KL[0]] + TT[KL[1]])
def left(ws, wl):
    d = (at(T2, ws, wl) - at(T0, ws, wl))[rows, 1]; return dict(smile=ws, lowerDown=wl, leastMm=round(float(d.min()), 4), greatestMm=round(float(d.max()), 4), medianMm=round(float(np.median(d)), 4))
mv = np.abs(at(T2, 0, 1) - at(T1, 0, 1)).max(1); tt = np.where((mv[I] > 0).any(1))[0]
def faces(ws, wl):
    fn = lambda Q: np.cross(Q[I[tt, 1]] - Q[I[tt, 0]], Q[I[tt, 2]] - Q[I[tt, 0]]); f0, f1 = fn(at(T0, ws, wl)), fn(at(T2, ws, wl)); l0, l1 = np.linalg.norm(f0, axis=1), np.linalg.norm(f1, axis=1); ok = (l0 > 1e-9) & (l1 > 1e-9)
    turn = np.degrees(np.arccos(np.clip((f0[ok] * f1[ok]).sum(1) / (l0[ok] * l1[ok]), -1, 1))); return dict(smile=ws, lowerDown=wl, largestTurnOfAFaceDeg=round(float(turn.max()), 1), trianglesTurnedOver30Deg=int((turn > 30).sum()), smallestRatioOfAnArea=round(float((l1[ok] / l0[ok]).min()), 3))
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(['git', '-C', here, *c], capture_output=True, text=True).stdout.strip()
rep = dict(tool='pipeline/heads/donnie/tripo/second_builder/lower_lip_step_taken_back_at_mouth_lower_down.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), landed=False,
           base=dict(file=os.path.basename(a.base), sha256=sha(a.base), bytes=os.path.getsize(a.base)), **{'in': dict(file=os.path.basename(a.inp), sha256=sha(a.inp), bytes=n0)}, out=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)),
           rowsWithAStep=len(rows), largestStepMmWithBothSmileShapesWhole=round(float(step.max()), 3), leastStepMm=round(float(step[rows].min()), 4), rowsWritten=written, rowsOneShapeAloneHolds=one, rowsNeitherShapeHoldsAndSoNotWritten=neither,
           whatIsLeftOfTheStepOnThoseRows=[left(1, 1), left(0.75, 0.40), left(0.74, 0), left(0, 1)], trianglesThatHoldAWrittenRow=int(len(tt)), theirFacesAgainstBASE=[faces(0.75, 0.40), faces(0, 1), faces(1, 1)],
           checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').split('\n') if l.strip()])))
json.dump(rep, open(a.report, 'w'), indent=1, allow_nan=False); json.load(open(a.report))
print('rows with a step', len(rows), 'largest mm', rep['largestStepMmWithBothSmileShapesWhole'], 'written', written, 'one shape alone', one, 'neither', neither, '| left', [(x['smile'], x['lowerDown'], x['leastMm'], x['greatestMm']) for x in rep['whatIsLeftOfTheStepOnThoseRows']],
      '| triangles', len(tt), [(x['smile'], x['lowerDown'], x['largestTurnOfAFaceDeg'], x['trianglesTurnedOver30Deg'], x['smallestRatioOfAnArea']) for x in rep['theirFacesAgainstBASE']], '| out', rep['out']['sha256'][:8], rep['out']['bytes'], 'in', rep['in']['sha256'][:8], n0)
