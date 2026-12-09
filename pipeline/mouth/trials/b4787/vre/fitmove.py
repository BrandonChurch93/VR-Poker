#!/usr/bin/env python3
"""fitmove.py <fitted a.glb> <fitted b.glb>: one recipe fitted over two head files: what of the PIECE (parts 1 and up, _PART) differs between the two fitted
files. Reads the files only, no draw. By part: points and triangles in each; where the counts agree the points are taken in their order and the greatest
move of the rest place and of each shape's delta is printed in mm (and in head mm of the piece's scale where said), with the shapes that move most; colours
and uv the same or not. For the skin (part 0): points and triangles."""
import sys, json, struct, numpy as np
def load(p):
    b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); return g, b[20 + n + 8:]
CT = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
def acc(g, raw, i):
    a = g['accessors'][i]; n = NC[a['type']]; dt = np.dtype(CT[a['componentType']])
    if 'bufferView' not in a:
        out = np.zeros((a['count'], n), dt); sp = a.get('sparse')
        if sp:
            vi = g['bufferViews'][sp['indices']['bufferView']]; idx = np.frombuffer(raw, np.dtype(CT[sp['indices']['componentType']]), sp['count'], vi.get('byteOffset', 0) + sp['indices'].get('byteOffset', 0))
            vv = g['bufferViews'][sp['values']['bufferView']]; out[idx] = np.frombuffer(raw, dt, sp['count'] * n, vv.get('byteOffset', 0) + sp['values'].get('byteOffset', 0)).reshape(-1, n)
        return out
    v = g['bufferViews'][a['bufferView']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride')
    if st and st != dt.itemsize * n: return np.array([np.frombuffer(raw, dt, n, o + k * st) for k in range(a['count'])])
    return np.frombuffer(raw, dt, a['count'] * n, o).reshape(-1, n)
def head(p):
    g, raw = load(p); m = next(m for m in g['meshes'] if 'jawOpen' in (m.get('extras') or {}).get('targetNames', [])); pr = m['primitives'][0]; A = pr['attributes']
    return dict(P=acc(g, raw, A['POSITION']).astype(float), UV=acc(g, raw, A['TEXCOORD_0']), C=acc(g, raw, A['COLOR_0']), part=acc(g, raw, A['_PART']).ravel().round().astype(int),
                F=acc(g, raw, pr['indices']).ravel().astype(int).reshape(-1, 3), names=m['extras']['targetNames'], T=[acc(g, raw, t['POSITION']).astype(float) for t in pr['targets']], prims=len(m['primitives']))
a, b = head(sys.argv[1]), head(sys.argv[2])
print(f"draws of the head mesh: {a['prims']} and {b['prims']}; shapes {len(a['names'])} and {len(b['names'])}, the same names in the same order: {a['names'] == b['names']}")
for k in sorted(set(a['part']) | set(b['part'])):
    ia, ib = np.nonzero(a['part'] == k)[0], np.nonzero(b['part'] == k)[0]
    ta = int((a['part'][a['F'][:, 0]] == k).sum()); tb = int((b['part'][b['F'][:, 0]] == k).sum())
    s = f"part {k}: points {len(ia)} and {len(ib)}, triangles (by their first point) {ta} and {tb}"
    if k and len(ia) == len(ib):
        dr = np.linalg.norm(a['P'][ia] - b['P'][ib], axis=1) * 1000; mv = []
        for i, n in enumerate(a['names']):
            d = np.linalg.norm(a['T'][i][ia] - b['T'][i][ib], axis=1) * 1000
            if d.max() > 1e-4: mv.append((d.max(), n, int((d > 1e-4).sum())))
        mv.sort(reverse=True)
        fa = a['F'][a['part'][a['F'][:, 0]] == k]; fb = b['F'][b['part'][b['F'][:, 0]] == k]
        ra = {v: j for j, v in enumerate(ia)}; rb = {v: j for j, v in enumerate(ib)}
        same_f = len(fa) == len(fb) and all(tuple(ra.get(v, -1 - a['part'][v]) for v in t) == tuple(rb.get(v, -1 - b['part'][v]) for v in u) for t, u in zip(fa, fb))
        s += (f"; rest place moves at most {dr.max():.4f} mm (points moving over 0.0001 mm: {int((dr > 1e-4).sum())}; median {np.median(dr):.4f} mm); shapes whose delta moves over 0.0001 mm: {len(mv)}"
              + (f", greatest {mv[0][0]:.4f} mm in {mv[0][1]} ({mv[0][2]} points); next {[(round(x, 4), n, c) for x, n, c in mv[1:5]]}" if mv else '')
              + f"; uv the same: {bool(np.array_equal(a['UV'][ia], b['UV'][ib]))}; colours the same: {bool(np.array_equal(a['C'][ia], b['C'][ib]))}; triangles the same by the part's own point numbers: {same_f}")
    print(s)
