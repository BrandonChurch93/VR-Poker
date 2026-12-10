#!/usr/bin/env python3
# points_with_a_normal_of_length_0_by_files.py (second builder; after B5822 (2)). A READ by files alone: nothing is written but the JSON.
# WHAT: for every draw of a head file: how many points carry a NORMAL of length 0 (under 1e-6), how many a length that is neither 0 nor
# 1 (off by over 0.01); how many triangles have one, two or three corners of normal 0, split by area 0 at rest or not; the box of those
# points (mm, the node's frame); the areas of the triangles that are NOT of area 0 at rest and have a corner of normal 0; whether the
# draw's shapes carry normals of their own (then a shape could change a normal; if not, a normal is the same at every state).
# With --json (proofs of triangles_of_area_0_at_rest_what_stands_behind_their_px.py): of the triangles those reads name in the draw
# "head", how many have one, two, three corners of normal 0.
# WHY: scratch stills of job 1065 show px of 0, 0, 0 where the rough's triangles of area 0 at rest come to the front. This tool says what
# the FILE holds at those triangles' points. It does not say why a drawer gives 0, 0, 0; that stays UNKNOWN until read at the drawer.
#   python3 -B points_with_a_normal_of_length_0_by_files.py --in HEAD.glb [--json READ.json ...] [--says TEXT] [--out J]
import argparse, hashlib, json, os, struct, subprocess
import numpy as np
CT = {5120: ('i1', 1), 5121: ('u1', 1), 5122: ('<i2', 2), 5123: ('<u2', 2), 5125: ('<u4', 4), 5126: ('<f4', 4)}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
ap = argparse.ArgumentParser(); ap.add_argument('--in', dest='inp', required=True); ap.add_argument('--json', action='append', default=[]); ap.add_argument('--says', default=''); ap.add_argument('--out'); a = ap.parse_args()
here = os.path.dirname(os.path.abspath(__file__))
def git(*c):
    try: return subprocess.run(['git', *c], cwd=here, capture_output=True, text=True).stdout.strip()
    except Exception: return ''
f = open(a.inp, 'rb').read(); jl = struct.unpack('<I', f[12:16])[0]; g = json.loads(f[20:20 + jl]); b0 = 20 + jl + 8
def acc(i):
    A = g['accessors'][i]; dt, sz = CT[A['componentType']]; n = NC[A['type']]; bv = g['bufferViews'][A['bufferView']]; o = b0 + bv.get('byteOffset', 0) + A.get('byteOffset', 0); st = bv.get('byteStride', 0); c = A['count']
    if st and st != sz * n: return np.frombuffer(f, dtype='u1', count=st * c, offset=o).reshape(c, st)[:, :sz * n].copy().view(dt).reshape(c, n)
    return np.frombuffer(f, dtype=dt, count=c * n, offset=o).reshape(c, n)
T = set()
for p in a.json:
    for st in json.load(open(p))['states'].values():
        for per in st.values():
            for e in per.values():
                for t in e['trianglesThatMakeThem']: T.add(int(t['numberInTheHeadDraw']))
T = np.array(sorted(T), dtype=int); draws = []
for m in g['meshes']:
    for q in m['primitives']:
        if 'NORMAL' not in q['attributes']: draws.append(dict(draw=m['name'], normals='none in the file')); print(m['name'], '| no normals in the file'); continue
        P = acc(q['attributes']['POSITION']).astype(np.float64) * 1000.0; N = acc(q['attributes']['NORMAL']).astype(np.float64); I = acc(q['indices']).reshape(-1, 3).astype(np.int64)
        ln = np.linalg.norm(N, axis=1); z = ln < 1e-6; odd = (~z) & (np.abs(ln - 1) > 0.01)
        ar = np.linalg.norm(np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]), axis=1) / 2; a0 = ar < 1e-9; k = z[I].sum(axis=1)
        tg = q.get('targets', []); withN = sum(1 for t in tg if 'NORMAL' in t)
        r = dict(draw=m['name'], points=int(len(P)), pointsWithANormalOfLength0=int(z.sum()), pointsWithALengthNeither0Nor1=int(odd.sum()), triangles=int(len(I)), trianglesOfArea0AtRest=int(a0.sum()),
                 trianglesByCornersOfNormal0={str(c): dict(ofArea0AtRest=int(((k == c) & a0).sum()), notOfArea0AtRest=int(((k == c) & ~a0).sum())) for c in (1, 2, 3)},
                 trianglesOfArea0AtRestWithNoCornerOfNormal0=int(((k == 0) & a0).sum()), shapes=len(tg), shapesThatCarryNormals=withN)
        if z.sum(): r['boxOfThePointsOfNormal0Mm'] = [P[z].min(axis=0).round(1).tolist(), P[z].max(axis=0).round(1).tolist()]
        w = np.where((k > 0) & ~a0)[0]
        if len(w): r['notOfArea0AtRestWithACornerOfNormal0'] = [dict(number=int(t), cornersOfNormal0=int(k[t]), areaMm2=round(float(ar[t]), 4), middleMm=P[I[t]].mean(axis=0).round(1).tolist()) for t in w]
        if m['name'] == 'head' and len(T):
            if T.max() >= len(I): raise SystemExit('a number past the draw')
            kt = k[T]; pts = np.unique(I[T]); r['ofTheNamedTriangles'] = dict(named=int(len(T)), cornersOfNormal0={str(c): int((kt == c).sum()) for c in (0, 1, 2, 3)}, theirPoints=int(len(pts)), theirPointsOfNormal0=int(z[pts].sum()))
        draws.append(r)
        print(m['name'], '| points', r['points'], '| normal of length 0:', r['pointsWithANormalOfLength0'], '| neither 0 nor 1:', r['pointsWithALengthNeither0Nor1'], '| triangles', r['triangles'], '| area 0 at rest', r['trianglesOfArea0AtRest'],
              '| corners of normal 0 (1, 2, 3), area 0:', [r['trianglesByCornersOfNormal0'][c]['ofArea0AtRest'] for c in '123'], 'not area 0:', [r['trianglesByCornersOfNormal0'][c]['notOfArea0AtRest'] for c in '123'],
              '| area 0 with no such corner', r['trianglesOfArea0AtRestWithNoCornerOfNormal0'], '| shapes', r['shapes'], 'that carry normals', withN, '| box', r.get('boxOfThePointsOfNormal0Mm'))
        if 'notOfArea0AtRestWithACornerOfNormal0' in r: print('   not of area 0 at rest: areas mm2', sorted(x['areaMm2'] for x in r['notOfArea0AtRestWithACornerOfNormal0']))
        if 'ofTheNamedTriangles' in r: print('   of the named triangles:', r['ofTheNamedTriangles'])
if a.out: json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/points_with_a_normal_of_length_0_by_files.py', says=a.says, checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').splitlines() if l.strip()])),
                        file=dict(path=a.inp, sha256=hashlib.sha256(f).hexdigest()), namedFrom=a.json, draws=draws), open(a.out, 'w'), indent=1)
