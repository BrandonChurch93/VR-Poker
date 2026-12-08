#!/usr/bin/env python3
"""stretch.py <head.glb> [mix json]: B3011 (3), the black wedge by parts: the head's all-skin triangles (every point _PART 0) whose longest edge grows most under a
mix of the head's own shapes (default jawOpen 0.45 with sal_laughUpperLip 1.0 where the head has it): a triangle of the lip's inside that joins a point that goes
down with the jaw to points that stay with the upper lip is drawn out into a long sliver before the upper row. Prints the eight that grow most, with their points."""
import sys, numpy as np, json, struct
raw = open(sys.argv[1], 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); binb = raw[20 + jl + 8:]
DT = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4'}; WD = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'VEC2': 2}
def rd(bvi, ct, n, w, off=0):
    bv = g['bufferViews'][bvi]; return np.frombuffer(binb, DT[ct], n * w, bv.get('byteOffset', 0) + off).reshape(-1, w).astype(float)
def acc(i):
    ac = g['accessors'][i]; w = WD[ac['type']]
    a = rd(ac['bufferView'], ac['componentType'], ac['count'], w, ac.get('byteOffset', 0)).copy() if 'bufferView' in ac else np.zeros((ac['count'], w))
    if 'sparse' in ac:
        s = ac['sparse']; ix = rd(s['indices']['bufferView'], s['indices']['componentType'], s['count'], 1, s['indices'].get('byteOffset', 0)).ravel().astype(int)
        a[ix] = rd(s['values']['bufferView'], ac['componentType'], s['count'], w, s['values'].get('byteOffset', 0))
    return a
head = [n for n in g['nodes'] if n.get('name') == 'head'][0]; m = g['meshes'][head['mesh']]; pr = m['primitives'][0]; names = m['extras']['targetNames']
P = acc(pr['attributes']['POSITION']); part = acc(pr['attributes']['_PART']).ravel().round().astype(int); I = acc(pr['indices']).reshape(-1, 3).astype(int)
mix = json.loads(sys.argv[2]) if len(sys.argv) > 2 else {'jawOpen': 0.45, 'sal_laughUpperLip': 1.0}
Q = P.copy(); used = {}
for n, wgt in mix.items():
    if n in names: Q += wgt * acc(pr['targets'][names.index(n)]['POSITION']); used[n] = wgt
jd = -acc(pr['targets'][names.index('jawOpen')]['POSITION'])[:, 1] * 1000
F = I[(part[I] == 0).all(1)]
def edges(X):
    a, b, c = X[F[:, 0]], X[F[:, 1]], X[F[:, 2]]; return np.stack([np.linalg.norm(a - b, axis=1), np.linalg.norm(b - c, axis=1), np.linalg.norm(c - a, axis=1)], 1)
e0, e1 = edges(P), edges(Q); grow = (e1.max(1) - e0.max(1)) * 1000
print(f"{sys.argv[1]}: {len(P)} points, {len(F)} all-skin triangles, mix {used}; triangles whose longest edge grows by over 3 mm: {int((grow > 3).sum())}, over 6 mm: {int((grow > 6).sum())}")
for i in np.argsort(-grow)[:8]:
    f = F[i]; print(f"   points {[int(v) for v in f]}: longest edge {e0[i].max() * 1000:.1f} mm at rest, {e1[i].max() * 1000:.1f} mm in the mix; jawOpen 1.0 takes its points down {[round(float(jd[v]), 1) for v in f]} mm; rest x {[round(float(P[v, 0] * 1000), 1) for v in f]}, y {[round(float(P[v, 1] * 1000), 1) for v in f]}, z {[round(float(P[v, 2] * 1000), 1) for v in f]} mm")
