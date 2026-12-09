#!/usr/bin/env python3
"""named_points_at_a_face_by_shape_in_head_files.py: a READER; it holds no bar
and judges nothing. For head files that keep the same points in the same order,
it prints where given points of the head's draw stand at a face (mm, the head's
own frame; x over 0 is the picture's right from the seat) and how much of each
point's y each shape of that face gives (weight times the shape's row).

  --file NAME=path (twice or more)  --points 3215,3068  --face '{"jawOpen":0.6}'
  --says TEXT  --out JSON
"""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import glbio

def head(path):
    J, B = glbio.load(path)
    nd = [n for n in J['nodes'] if n.get('name') == 'head'][0]
    m = J['meshes'][nd['mesh']]; p = m['primitives'][0]; tn = m['extras']['targetNames']
    P = np.array(glbio.acc(J, B, p['attributes']['POSITION']), dtype=np.float64) * 1000
    T = {n: np.array(glbio.acc(J, B, p['targets'][i]['POSITION']), dtype=np.float64) * 1000
         for i, n in enumerate(tn)}
    return P, T

ap = argparse.ArgumentParser()
ap.add_argument('--file', action='append', required=True)
ap.add_argument('--points', required=True)
ap.add_argument('--face', required=True)
ap.add_argument('--says', default='')
ap.add_argument('--out', required=True)
a = ap.parse_args()
ids = [int(v) for v in a.points.split(',')]
w = json.loads(a.face)
out = {'tool': 'pipeline/heads/donnie/tripo/second_builder/' + os.path.basename(__file__),
       'says': a.says, 'face': w, 'points': ids, 'files': {}}
r2 = lambda v: round(float(v), 2)
for f in a.file:
    name, path = f.split('=', 1)
    P, T = head(path)
    X = P + sum(v * T[n] for n, v in w.items())
    e = {'sha256': hashlib.sha256(open(path, 'rb').read()).hexdigest(), 'headPoints': int(len(P)),
         'atRestMm': [[r2(v) for v in P[i]] for i in ids],
         'atTheFaceMm': [[r2(v) for v in X[i]] for i in ids],
         'yStepToTheNextPointMm': [r2(X[ids[k + 1]][1] - X[ids[k]][1]) for k in range(len(ids) - 1)],
         'yByShapeMm': {n: [r2(v * T[n][i][1]) for i in ids] for n, v in w.items()
                        if max(abs(v * T[n][i][1]) for i in ids) > 0.05}}
    out['files'][name] = e
    print(name, e['sha256'][:8], 'y at the face', [p[1] for p in e['atTheFaceMm']],
          'steps', e['yStepToTheNextPointMm'])
names = list(out['files'])
d = {}
for n in names[1:]:
    A, Bf = out['files'][names[0]]['yByShapeMm'], out['files'][n]['yByShapeMm']
    d[n] = {s: [r2(Bf.get(s, [0] * len(ids))[k] - A.get(s, [0] * len(ids))[k]) for k in range(len(ids))]
            for s in sorted(set(A) | set(Bf))
            if max(abs(Bf.get(s, [0] * len(ids))[k] - A.get(s, [0] * len(ids))[k]) for k in range(len(ids))) > 0.05}
    print(n, 'less', names[0], 'y by shape:', d[n])
out['yByShapeLessTheFirstFileMm'] = d
json.dump(out, open(a.out, 'w'), indent=1)
