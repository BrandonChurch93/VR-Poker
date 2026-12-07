#!/usr/bin/env python3
"""carry_points_into.py: carries named points of the draw `head` (their place at rest and their rows in named shapes) from one head file INTO
another that was made from an older file of the same points, in place (same accessors, same bytes' length), and writes the result (numpy).
    python3 carry_points_into.py --into HAIRS.glb --from NAMED.glb --points 1169,1283 --shapes eyeBlinkLeft,eyeBlinkRight --out OUT.glb [--report R.json]
Stops unless the two files' `head` draws have the same count of points and, for each shape named, the same sparse set of points. Only the
points named are written (rest POSITION), and for each shape named only those of its sparse values that stand on the points named. Nothing
else in the file is touched: no normal, no colour, no picture, no other draw."""
import argparse, hashlib, json, numpy as np, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--into', required=True); ap.add_argument('--from', dest='frm', required=True); ap.add_argument('--points', required=True)
ap.add_argument('--shapes', default=''); ap.add_argument('--out', required=True); ap.add_argument('--report'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
pts = [int(v) for v in a.points.split(',')]; shapes = [s for s in a.shapes.split(',') if s]
J, B = glbio.load(a.into); K, C = glbio.load(a.frm)
mj = next(m for m in J['meshes'] if m['name'] == 'head'); mk = next(m for m in K['meshes'] if m['name'] == 'head'); pj, pk = mj['primitives'][0], mk['primitives'][0]
P = glbio.acc(J, B, pj['attributes']['POSITION']); Q = glbio.acc(K, C, pk['attributes']['POSITION']); assert P.shape == Q.shape, 'the two head draws differ in points'
rep = {'tool': 'pipeline/heads/donnie/tripo/carry_points_into.py', 'into': {'sha256': sha(a.into), 'bytes': os.path.getsize(a.into)}, 'from': {'sha256': sha(a.frm)}, 'points': pts, 'restMovedMm': {}, 'shapes': {}}
for p in pts: rep['restMovedMm'][p] = round(float(np.linalg.norm(P[p] - Q[p])) * 1000, 3)
P[pts] = Q[pts]; glbio.put(J, B, pj['attributes']['POSITION'], P)
def sparse(G, Bf, ai):
    acc = G['accessors'][ai]; s = acc['sparse']; vi = G['bufferViews'][s['indices']['bufferView']]; vv = G['bufferViews'][s['values']['bufferView']]
    io = vi.get('byteOffset', 0) + s['indices'].get('byteOffset', 0); vo = vv.get('byteOffset', 0) + s['values'].get('byteOffset', 0); it = np.dtype(glbio.CT[s['indices']['componentType']])
    idx = np.frombuffer(bytes(Bf), it, s['count'], io).astype(np.int64); val = np.frombuffer(bytes(Bf), '<f4', s['count'] * 3, vo).reshape(-1, 3).copy()
    assert 'bufferView' not in acc, 'a shape with a dense base is not handled'
    return acc, idx, val, vo
for sname in shapes:
    i = mj['extras']['targetNames'].index(sname); assert mk['extras']['targetNames'].index(sname) == i
    aj, ij, vj, oj = sparse(J, B, pj['targets'][i]['POSITION']); ak, ik, vk, ok = sparse(K, C, pk['targets'][i]['POSITION'])
    assert np.array_equal(ij, ik), f'{sname}: the sparse sets differ'
    rows = [int(np.nonzero(ij == p)[0][0]) for p in pts if (ij == p).any()]; moved = {int(ij[r]): round(float(np.linalg.norm(vj[r] - vk[r])) * 1000, 3) for r in rows}
    vj[rows] = vk[rows]; B[oj:oj + vj.nbytes] = vj.astype('<f4').tobytes()
    if 'min' in aj:
        full = np.zeros((aj['count'], 3), np.float32); full[ij] = vj; aj['min'] = full.min(0).tolist(); aj['max'] = full.max(0).tolist()
    rep['shapes'][sname] = {'pointsOfTheNamedThatTheShapeCarries': len(rows), 'movedMm': moved}
glbio.save(a.out, J, B); rep['out'] = {'sha256': sha(a.out), 'bytes': os.path.getsize(a.out)}
print(json.dumps(rep))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
