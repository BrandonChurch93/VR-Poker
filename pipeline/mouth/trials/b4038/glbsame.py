#!/usr/bin/env python3
"""glbsame.py <a.glb> <b.glb> [--stiff <shape>]: two fitted files, accessor by accessor: which hold other bytes, and for each such one of a shape which rows
differ, by part, and by how much in x, y, z (mm). --stiff <shape>: with the rest place plus that shape at weight 1, the greatest change between a and b of
the distance between any two points of part 2 (the lower row). Reads the files only."""
import sys, json, struct, numpy as np
def load(p):
    b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); return g, b[20 + n + 8:]
CT = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
def acc(g, raw, i):
    a = g['accessors'][i]; n = NC[a['type']]; dt = np.dtype(CT[a['componentType']])
    if 'bufferView' not in a:   # a sparse accessor over zeros: its named rows hold values, every other row 0
        out = np.zeros((a['count'], n), dt); sp = a.get('sparse')
        if sp:
            bi = g['bufferViews'][sp['indices']['bufferView']]; bw = g['bufferViews'][sp['values']['bufferView']]
            ix = np.frombuffer(raw, np.dtype(CT[sp['indices']['componentType']]), sp['count'], bi.get('byteOffset', 0) + sp['indices'].get('byteOffset', 0))
            out[ix] = np.frombuffer(raw, dt, sp['count'] * n, bw.get('byteOffset', 0) + sp['values'].get('byteOffset', 0)).reshape(sp['count'], n)
        return out
    bv = g['bufferViews'][a['bufferView']]; o = bv.get('byteOffset', 0) + a.get('byteOffset', 0); st = bv.get('byteStride')
    if st and st != dt.itemsize * n: return np.stack([np.frombuffer(raw, dt, n, o + k * st) for k in range(a['count'])])
    return np.frombuffer(raw, dt, a['count'] * n, o).reshape(a['count'], n)
ga, ra = load(sys.argv[1]); gb, rb = load(sys.argv[2]); print(f"a {sys.argv[1]} ({len(ra)} B of buffer), b {sys.argv[2]} ({len(rb)} B)")
print(f"accessors {len(ga['accessors'])} and {len(gb['accessors'])}; meshes {len(ga['meshes'])} and {len(gb['meshes'])}; the json less its accessors' min and max the same: {json.dumps({k: v for k, v in ga.items() if k != 'accessors'}, sort_keys=True) == json.dumps({k: v for k, v in gb.items() if k != 'accessors'}, sort_keys=True)}")
use = {}
for mi, m in enumerate(ga['meshes']):
    nm = m.get('extras', {}).get('targetNames', [])
    for pi, pr in enumerate(m['primitives']):
        for k, v in pr['attributes'].items(): use[v] = f"mesh {mi} prim {pi} {k}"
        if 'indices' in pr: use[pr['indices']] = f"mesh {mi} prim {pi} indices"
        for ti, t in enumerate(pr.get('targets', [])):
            for k, v in t.items(): use[v] = f"mesh {mi} prim {pi} shape {nm[ti] if ti < len(nm) else ti} {k}"
tot = 0
for i in range(len(ga['accessors'])):
    A, B = acc(ga, ra, i), acc(gb, rb, i)
    if A.shape == B.shape and A.tobytes() == B.tobytes(): continue
    tot += 1; line = f"accessor {i} ({use.get(i, 'not of a mesh')}): differs"
    if A.shape == B.shape and A.dtype.kind == 'f':
        d = (B.astype(float) - A.astype(float)) * 1000; rows = np.nonzero(np.abs(d).max(axis=1) > 1e-4)[0]; line += f"; rows {len(rows)} of {len(A)}"
        if len(rows) and A.shape[1] == 3:
            mi = int(use[i].split()[1]); pr = ga['meshes'][mi]['primitives'][int(use[i].split()[3])]; pa = next((v for k, v in pr['attributes'].items() if k == '_PART'), None)
            part = acc(ga, ra, pa).ravel().round().astype(int)[rows] if pa is not None else np.zeros(len(rows), int)
            line += f"; by part {dict(zip(*[x.tolist() for x in np.unique(part, return_counts=True)]))}; x {d[rows, 0].min():+.4f} to {d[rows, 0].max():+.4f}, y {d[rows, 1].min():+.4f} to {d[rows, 1].max():+.4f}, z {d[rows, 2].min():+.4f} to {d[rows, 2].max():+.4f} mm"
    print(line)
print(f"accessors that differ: {tot}")
if '--stiff' in sys.argv:
    s = sys.argv[sys.argv.index('--stiff') + 1]
    for mi, m in enumerate(ga['meshes']):
        nm = m.get('extras', {}).get('targetNames', [])
        if s not in nm: continue
        for pr in m['primitives']:
            if '_PART' not in pr['attributes']: continue
            part = acc(ga, ra, pr['attributes']['_PART']).ravel().round().astype(int); m2 = part == 2; out = []
            for g, r in ((ga, ra), (gb, rb)):
                P = (acc(g, r, pr['attributes']['POSITION']).astype(float) + acc(g, r, pr['targets'][nm.index(s)]['POSITION']).astype(float))[m2] * 1000; out.append(np.linalg.norm(P[:, None] - P[None], axis=2))
            R = acc(ga, ra, pr['attributes']['POSITION']).astype(float)[m2] * 1000; rest = np.linalg.norm(R[:, None] - R[None], axis=2)
            print(f"--stiff {s}: part 2 holds {int(m2.sum())} points; the greatest change of a distance between two of them, a to b, at weight 1: {np.abs(out[1] - out[0]).max():.5f} mm; against the rest place: a {np.abs(out[0] - rest).max():.4f} mm, b {np.abs(out[1] - rest).max():.4f} mm")
