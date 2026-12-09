#!/usr/bin/env python3
"""trial_e1_film_lower_lid_cheek_squint_scaled.py (second builder, B5072's ONE proposal, bars E1 to E8 in NOT_MET.md): a TRIAL
tool, scratch, not placed. At the laugh the film's cheekSquintRight lifts the lower lid of the eye at the picture's left
(eyeball_R) further than the rough's does (the cause print, 22b107e93). This tool scales ONE shape's POSITION rows on the draw
"head" at the points under one ball's middle and near it, in place.

    python3 -B second_builder/trial_e1_film_lower_lid_cheek_squint_scaled.py --in IN.glb --out OUT.glb [--ball eyeball_R]
        [--shape cheekSquintRight] --k 0.9 [--whole 24] [--reach 32] [--under 3] --poses trial_e1_poses.json --report r.json

w(row) = a(d) * b(y). d: the rest row's distance (mm) from the ball's node's place; a = 1 up to --whole, falling by a smooth step
to 0 at --reach. y: the rest row's height (mm) over the ball's node's place; b = 1 at --under mm under it or lower, falling by a
smooth step to 0 at its height (rows over the ball's middle, the upper lid's, are not written). The shape's row becomes
row * (1 - (1 - k) * w): k 1 writes nothing new, k 0 takes the shape off the rows at weight 1. Only rows the shape holds in its
sparse list are written (a row it does not hold is 0 and stays 0). No rest place, no normal, no triangle, no paint, no other
shape, no other mesh, no ball point; the file's length does not change. It never writes IN.
THE REPORT: the rows written and their weights; for each pose of --poses (shape weights), over the written rows: how far OUT
stands from IN (mm: most, median, how many over 0.1, 0.5, 1); for the triangles that hold a written row, the largest turn of a
face against IN (degrees), how many turned over 90, and the smallest and largest ratio of its area. numpy; glbio.py. It judges
nothing; how much of the ball shows is read by eye_opening_from_the_seat_by_shape.py."""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import glbio
ap = argparse.ArgumentParser()
for k in ('in', 'out', 'poses', 'report'): ap.add_argument('--' + k, required=True, dest='inp' if k == 'in' else k)
ap.add_argument('--ball', default='eyeball_R'); ap.add_argument('--shape', default='cheekSquintRight'); ap.add_argument('--k', type=float, required=True)
ap.add_argument('--whole', type=float, default=24.0); ap.add_argument('--reach', type=float, default=32.0); ap.add_argument('--under', type=float, default=3.0); a = ap.parse_args()
assert os.path.abspath(a.out) != os.path.abspath(a.inp), 'OUT is IN'; assert 0 <= a.k <= 1.5 and a.reach > a.whole and a.under > 0; sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
def head(path):
    J, B = glbio.load(path); nd = [n for n in J['nodes'] if n.get('name') == 'head'][0]; m = J['meshes'][nd['mesh']]; p = m['primitives'][0]; tn = m['extras']['targetNames']
    return J, B, p, tn
def shapes(J, B, p, tn): return {k: glbio.acc(J, B, p['targets'][i]['POSITION']).astype(np.float64) for i, k in enumerate(tn) if 'POSITION' in p['targets'][i]}
J, B, p, tn = head(a.inp); size0 = os.path.getsize(a.inp); P = glbio.acc(J, B, p['attributes']['POSITION']).astype(np.float64); I = glbio.acc(J, B, p['indices']).reshape(-1, 3).astype(np.int64); S0 = shapes(J, B, p, tn)
bn = [n for n in J['nodes'] if 'mesh' in n and J['meshes'][n['mesh']].get('name') == a.ball]; assert len(bn) == 1, 'no one node of that ball'; at = np.array(bn[0].get('translation') or [0, 0, 0], float)
hn = [n for n in J['nodes'] if n.get('name') == 'head'][0]; assert not any(k in hn for k in ('translation', 'rotation', 'scale', 'matrix')), "the head's node is laid somewhere: the ball's place is not in its rows' frame"
smooth = lambda t: (lambda u: u * u * (3 - 2 * u))(np.clip(t, 0, 1)); rel = (P - at) * 1000; d = np.linalg.norm(rel, axis=1)
w = smooth((a.reach - d) / (a.reach - a.whole)) * smooth(-rel[:, 1] / a.under)
ac = J['accessors'][p['targets'][tn.index(a.shape)]['POSITION']]; s = ac['sparse']; assert 'bufferView' not in ac and ac['componentType'] == 5126 and ac['type'] == 'VEC3', 'not a sparse float row'
CT = {5121: 'u1', 5123: '<u2', 5125: '<u4'}; vi = J['bufferViews'][s['indices']['bufferView']]; vv = J['bufferViews'][s['values']['bufferView']]; io = vi.get('byteOffset', 0) + s['indices'].get('byteOffset', 0); off = vv.get('byteOffset', 0) + s['values'].get('byteOffset', 0)
idx = np.frombuffer(bytes(B[io:io + s['count'] * np.dtype(CT[s['indices']['componentType']]).itemsize]), CT[s['indices']['componentType']]).astype(int)
rows = []
for i, r in enumerate(idx):
    if w[r] <= 0: continue
    o = off + i * 12; v = np.frombuffer(bytes(B[o:o + 12]), '<f4').astype(np.float64)
    if not v.any(): continue
    B[o:o + 12] = (v * (1 - (1 - a.k) * w[r])).astype('<f4').tobytes(); rows.append(int(r))
assert rows, 'no row to write'
if 'min' in ac or 'max' in ac:
    full = glbio.acc(J, B, p['targets'][tn.index(a.shape)]['POSITION']); ac['min'] = [float(x) for x in full.min(0)]; ac['max'] = [float(x) for x in full.max(0)]
glbio.save(a.out, J, B)
J2, B2, p2, tn2 = head(a.out); S1 = shapes(J2, B2, p2, tn2); P2 = glbio.acc(J2, B2, p2['attributes']['POSITION']).astype(np.float64)
assert np.array_equal(P2, P) and tn2 == tn and os.path.getsize(a.out) == size0, 'OUT differs from IN in more than the one shape'
other = [k for k in tn if k != a.shape and k in S0 and not np.array_equal(S1[k], S0[k])]; assert not other, f'other shapes differ: {other}'
ch = np.where(np.abs(S1[a.shape] - S0[a.shape]).max(1) > 0)[0]; assert set(int(x) for x in ch) <= set(rows), 'a row not meant was written'
lay = lambda Pp, S, W: Pp + sum(v * S[k] for k, v in W.items() if k in S)
mm = lambda x: round(float(x) * 1000, 3); poses = json.load(open(a.poses)); tri = I[np.isin(I, rows).any(axis=1)]
def faces(X):
    nrm = np.cross(X[tri[:, 1]] - X[tri[:, 0]], X[tri[:, 2]] - X[tri[:, 0]]); ar = np.linalg.norm(nrm, axis=1); return nrm / np.maximum(ar, 1e-18)[:, None], ar
rep = {'tool': 'pipeline/heads/donnie/tripo/second_builder/trial_e1_film_lower_lid_cheek_squint_scaled.py', 'toolSha256': sha(os.path.abspath(__file__)),
       'says': "a TRIAL, scratch, not placed (B5072's one proposal, bars E1 to E8 in NOT_MET.md); it judges nothing",
       'in': {'file': os.path.basename(a.inp), 'sha256': sha(a.inp), 'bytes': size0}, 'out': {'file': os.path.basename(a.out), 'sha256': sha(a.out), 'bytes': os.path.getsize(a.out)},
       'ball': a.ball, 'ballsNodesPlaceMm': [mm(x) for x in at], 'shape': a.shape, 'k': a.k, 'wholeMm': a.whole, 'reachMm': a.reach, 'underMm': a.under,
       'rowsTheShapeHolds': int(len(idx)), 'rowsWritten': len(rows), 'ofThemAtWeight1': int(sum(1 for r in rows if w[r] == 1)), 'rowsThatDifferFromIn': int(len(ch)),
       'writtenRowsRestHeightOverTheBallsPlaceMm': [mm(P[rows, 1].min() - at[1]), mm(P[rows, 1].max() - at[1])], 'restRowsThatDiffer': 0, 'otherShapesThatDiffer': 0, 'trianglesThatHoldAWrittenRow': int(len(tri)), 'poses': {}}
for name, W in poses.items():
    A0, A1 = lay(P, S0, W), lay(P, S1, W); mv = np.linalg.norm(A1 - A0, axis=1)[rows]; (n0, a0), (n1, a1) = faces(A0), faces(A1)
    turn = np.degrees(np.arccos(np.clip((n0 * n1).sum(1), -1, 1))); ratio = a1 / np.maximum(a0, 1e-18); allmv = np.linalg.norm(A1 - A0, axis=1)
    rep['poses'][name] = {'weights': W, 'noShapeOfThatNameInTheFile': sorted(k for k in W if k not in S0), 'outFromInOverTheWrittenRowsMm': {'most': mm(mv.max()), 'median': mm(np.median(mv)), 'over0_1': int((mv > 1e-4).sum()), 'over0_5': int((mv > 5e-4).sum()), 'over1': int((mv > 1e-3).sum())},
                          'outFromInOverAllRowsMostMm': mm(allmv.max()), 'facesAgainstIn': {'largestTurnDeg': round(float(turn.max()), 2), 'turnedOver90': int((turn > 90).sum()), 'smallestAreaRatio': round(float(ratio.min()), 4), 'largestAreaRatio': round(float(ratio.max()), 4)}}
json.dump(rep, open(a.report, 'w'), indent=1)
print(f"in {rep['in']['sha256'][:8]} out {rep['out']['sha256'][:8]} bytes {rep['out']['bytes']}; k {a.k} whole {a.whole} reach {a.reach} under {a.under}; rows written {len(rows)} ({rep['ofThemAtWeight1']} at weight 1) of {len(idx)} the shape holds; triangles {len(tri)}")
for name, e in rep['poses'].items():
    o = e['outFromInOverTheWrittenRowsMm']; f = e['facesAgainstIn']
    print(f"  {name}: out from in most {o['most']} mm, median {o['median']}, over 0.1/0.5/1 mm {o['over0_1']}/{o['over0_5']}/{o['over1']}; faces: largest turn {f['largestTurnDeg']} deg, over 90: {f['turnedOver90']}, area ratio {f['smallestAreaRatio']} to {f['largestAreaRatio']}")
