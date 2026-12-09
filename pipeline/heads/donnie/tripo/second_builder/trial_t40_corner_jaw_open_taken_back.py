#!/usr/bin/env python3
"""trial_t40_corner_jaw_open_taken_back.py (second builder, B5170 (2), bars T1 to T6 in NOT_MET.md): a TRIAL tool, scratch, not
placed. The far film row at tick 40 turned with step 3e1e7bad7, which re-laid jawOpen and viseme_aa. Around named points of the
draw "head" this tool takes that step's change of jawOpen back, and lays the same change times 0.749 into viseme_aa, so that the
widest speech (viseme_aa 1, jawOpen 0.749) keeps its place. It writes POSITION rows of those two shapes alone, in place.

    python3 -B second_builder/trial_t40_corner_jaw_open_taken_back.py --base BEFORE_THE_STEP.glb --step AFTER_THE_STEP.glb --in IN.glb
        --out OUT.glb --points 1559,1703,.. [--whole 2] [--reach 6] [--k 1] --poses trial_t40_poses.json --report r.json

BASE and STEP are the films before and after the step; IN is the file to change (its first rows must be STEP's rows, rest and
jawOpen and viseme_aa equal there; rows IN holds beyond them must be twins of earlier rows at the same rest place, and move with
them). c(row) = STEP's jawOpen less BASE's. w(row): 1 within --whole mm (rest distance) of the nearest named point, falling by a
smooth step to 0 at --reach mm. jawOpen takes -k * w * c; viseme_aa takes +0.749 * k * w * c. A row a shape does not hold in its
sparse list is NOT written and is counted. No rest place, no normal, no triangle, no other shape, no other mesh; the file's
length does not change. It never writes BASE, STEP or IN.
THE REPORT: for each pose of --poses (shape weights), over the written rows: how far OUT stands from IN (mm: most, median, how
many over 0.1, 0.5, 1); for the named points how far OUT stands from BASE at the pose "tick40" (bar T1's near reading) and how
far IN stood; for the triangles that hold a written row, per pose, the largest turn of a face against IN (degrees) and the
smallest ratio of its area. numpy; glbio.py. It judges nothing."""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import glbio
ap = argparse.ArgumentParser()
for k in ('base', 'step', 'in', 'out', 'points', 'poses', 'report'): ap.add_argument('--' + k, required=True, dest='inp' if k == 'in' else k)
ap.add_argument('--whole', type=float, default=2.0); ap.add_argument('--reach', type=float, default=6.0); ap.add_argument('--k', type=float, default=1.0); a = ap.parse_args()
assert os.path.abspath(a.out) not in [os.path.abspath(x) for x in (a.inp, a.base, a.step)], 'OUT is one of the files read'; sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
KJ, KA, F = 'jawOpen', 'viseme_aa', 0.749
def head(path):
    J, B = glbio.load(path); nd = [n for n in J['nodes'] if n.get('name') == 'head'][0]; m = J['meshes'][nd['mesh']]; p = m['primitives'][0]; tn = m['extras']['targetNames']
    return J, B, p, tn
def shapes(J, B, p, tn): return {k: glbio.acc(J, B, p['targets'][i]['POSITION']).astype(np.float64) for i, k in enumerate(tn) if 'POSITION' in p['targets'][i]}
Jb, Bb, pb, tnb = head(a.base); Js, Bs, ps, tns = head(a.step); J, B, p, tn = head(a.inp); size0 = os.path.getsize(a.inp)
Pb = glbio.acc(Jb, Bb, pb['attributes']['POSITION']).astype(np.float64); Ps = glbio.acc(Js, Bs, ps['attributes']['POSITION']).astype(np.float64); P = glbio.acc(J, B, p['attributes']['POSITION']).astype(np.float64)
I = glbio.acc(J, B, p['indices']).reshape(-1, 3).astype(np.int64); n = len(Ps); N = len(P)
Sb = shapes(Jb, Bb, pb, tnb); Ss = shapes(Js, Bs, ps, tns); S0 = shapes(J, B, p, tn)
assert len(Pb) == n and np.array_equal(Pb, Ps), 'BASE and STEP do not hold the same rest rows'
assert N >= n and np.array_equal(P[:n], Ps), "IN's first rows are not STEP's rest rows"
assert all(np.array_equal(S0[k][:n], Ss[k]) for k in (KJ, KA)), "IN's jawOpen or viseme_aa is not STEP's on the first rows"
twin = {}
for r in range(n, N):
    d = np.linalg.norm(P[:n] - P[r], axis=1); j = int(d.argmin()); assert d[j] == 0 and all(np.array_equal(S0[k][r], S0[k][j]) for k in (KJ, KA)), f'row {r} is no twin of an earlier row'; twin[r] = j
C = [int(x) for x in a.points.split(',') if x]; assert all(0 <= x < n for x in C)
c = np.zeros((N, 3)); c[:n] = Ss[KJ] - Sb[KJ]
for r, j in twin.items(): c[r] = c[j]
d = np.min(np.linalg.norm(P[:, None, :] - P[None, C, :], axis=2), axis=1) * 1000
t = np.clip((a.reach - d) / max(a.reach - a.whole, 1e-9), 0, 1); w = t * t * (3 - 2 * t)
rows = [int(r) for r in np.where((w > 0) & (np.linalg.norm(c, axis=1) > 0))[0]]; assert rows, 'no row to write'
CT = {5121: 'u1', 5123: '<u2', 5125: '<u4'}; where = {}; off = {}
for k in (KJ, KA):
    ac = J['accessors'][p['targets'][tn.index(k)]['POSITION']]; s = ac['sparse']; assert 'bufferView' not in ac and ac['componentType'] == 5126 and ac['type'] == 'VEC3', 'not a sparse float row'
    vi = J['bufferViews'][s['indices']['bufferView']]; vv = J['bufferViews'][s['values']['bufferView']]; io = vi.get('byteOffset', 0) + s['indices'].get('byteOffset', 0); off[k] = vv.get('byteOffset', 0) + s['values'].get('byteOffset', 0)
    idx = np.frombuffer(bytes(B[io:io + s['count'] * np.dtype(CT[s['indices']['componentType']]).itemsize]), CT[s['indices']['componentType']]).astype(int); where[k] = {int(r): i for i, r in enumerate(idx)}
written = {KJ: 0, KA: 0}; notHeld = {KJ: [], KA: []}
for r in rows:
    for k, f in ((KJ, -a.k), (KA, F * a.k)):
        if r not in where[k]: notHeld[k].append(r); continue
        o = off[k] + where[k][r] * 12; v = np.frombuffer(bytes(B[o:o + 12]), '<f4').astype(np.float64) + f * w[r] * c[r]; B[o:o + 12] = v.astype('<f4').tobytes(); written[k] += 1
for k in (KJ, KA):
    ac = J['accessors'][p['targets'][tn.index(k)]['POSITION']]
    if 'min' in ac or 'max' in ac:
        full = glbio.acc(J, B, p['targets'][tn.index(k)]['POSITION']); ac['min'] = [float(x) for x in full.min(0)]; ac['max'] = [float(x) for x in full.max(0)]
glbio.save(a.out, J, B)
J2, B2, p2, tn2 = head(a.out); S1 = shapes(J2, B2, p2, tn2); P2 = glbio.acc(J2, B2, p2['attributes']['POSITION']).astype(np.float64)
assert np.array_equal(P2, P) and tn2 == tn and os.path.getsize(a.out) == size0, 'OUT differs from IN in more than the two shapes'
other = [k for k in tn if k not in (KJ, KA) and not np.array_equal(S1[k], S0[k])]; assert not other, f'other shapes differ: {other}'
lay = lambda Pp, S, W: Pp + sum(v * S[k] for k, v in W.items() if k in S)
mm = lambda x: round(float(x) * 1000, 3); poses = json.load(open(a.poses)); tri = I[np.isin(I, rows).any(axis=1)]
def faces(X):
    nrm = np.cross(X[tri[:, 1]] - X[tri[:, 0]], X[tri[:, 2]] - X[tri[:, 0]]); ar = np.linalg.norm(nrm, axis=1); return nrm / np.maximum(ar, 1e-18)[:, None], ar
rep = {'tool': 'pipeline/heads/donnie/tripo/second_builder/trial_t40_corner_jaw_open_taken_back.py', 'toolSha256': sha(os.path.abspath(__file__)),
       'says': 'a TRIAL, scratch, not placed (B5170 (2), bars T1 to T6 in NOT_MET.md); it judges nothing',
       'base': {'file': os.path.basename(a.base), 'sha256': sha(a.base)}, 'step': {'file': os.path.basename(a.step), 'sha256': sha(a.step)}, 'in': {'file': os.path.basename(a.inp), 'sha256': sha(a.inp), 'bytes': size0},
       'out': {'file': os.path.basename(a.out), 'sha256': sha(a.out), 'bytes': os.path.getsize(a.out)}, 'namedPoints': C, 'wholeMm': a.whole, 'reachMm': a.reach, 'k': a.k, 'factorIntoVisemeAa': F,
       'rowsWithAWeightAndAChange': len(rows), 'ofThemAtWeight1': int(sum(1 for r in rows if w[r] == 1)), 'ofThemTwinsBeyondStepsRows': int(sum(1 for r in rows if r >= n)), 'rowsWritten': written,
       'rowsNotHeldByTheShapeAndNotWritten': {k: len(v) for k, v in notHeld.items()}, 'restRowsThatDiffer': 0, 'otherShapesThatDiffer': 0, 'trianglesThatHoldAWrittenRow': int(len(tri)), 'poses': {}}
for name, W in poses.items():
    A0, A1 = lay(P, S0, W), lay(P, S1, W); mv = np.linalg.norm(A1 - A0, axis=1)[rows]; (n0, a0), (n1, a1) = faces(A0), faces(A1)
    turn = np.degrees(np.arccos(np.clip((n0 * n1).sum(1), -1, 1))); ratio = a1 / np.maximum(a0, 1e-18); allmv = np.linalg.norm(A1 - A0, axis=1)
    e = {'weights': W, 'noShapeOfThatNameInTheFile': sorted(k for k in W if k not in S0), 'outFromInOverTheWrittenRowsMm': {'most': mm(mv.max()), 'median': mm(np.median(mv)), 'over0_1': int((mv > 1e-4).sum()), 'over0_5': int((mv > 5e-4).sum()), 'over1': int((mv > 1e-3).sum())},
         'outFromInOverAllRowsMostMm': mm(allmv.max()), 'facesAgainstIn': {'largestTurnDeg': round(float(turn.max()), 2), 'turnedOver90': int((turn > 90).sum()), 'smallestAreaRatio': round(float(ratio.min()), 4), 'largestAreaRatio': round(float(ratio.max()), 4)}}
    if name == 'tick40':
        Ab = lay(Pb, Sb, W); e['namedPointsFromBaseMm'] = [{'point': x, 'inFromBase': mm(np.linalg.norm(A0[x] - Ab[x])), 'outFromBase': mm(np.linalg.norm(A1[x] - Ab[x]))} for x in C]
        e['namedPointsOutFromBaseMostMm'] = max(r['outFromBase'] for r in e['namedPointsFromBaseMm']); e['namedPointsInFromBaseMostMm'] = max(r['inFromBase'] for r in e['namedPointsFromBaseMm'])
    rep['poses'][name] = e
json.dump(rep, open(a.report, 'w'), indent=1)
print(f"in {rep['in']['sha256'][:8]} out {rep['out']['sha256'][:8]} bytes {rep['out']['bytes']}; rows {len(rows)} ({rep['ofThemAtWeight1']} at weight 1, {rep['ofThemTwinsBeyondStepsRows']} twins); written {written}; not held {rep['rowsNotHeldByTheShapeAndNotWritten']}; triangles {len(tri)}")
for name, e in rep['poses'].items():
    o = e['outFromInOverTheWrittenRowsMm']; f = e['facesAgainstIn']; x = f"; named points from BASE: in most {e['namedPointsInFromBaseMostMm']} mm, out most {e['namedPointsOutFromBaseMostMm']} mm" if name == 'tick40' else ''
    print(f"  {name}: out from in most {o['most']} mm, median {o['median']}, over 0.1/0.5/1 mm {o['over0_1']}/{o['over0_5']}/{o['over1']}; faces: largest turn {f['largestTurnDeg']} deg, over 90: {f['turnedOver90']}, area ratio {f['smallestAreaRatio']} to {f['largestAreaRatio']}{x}")
