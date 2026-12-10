"""SCRATCH men_teeth.py (B5862 (4)): by files alone, how a head file holds its teeth: the draws (nodes with a mesh), each one's parent, node moves,
primitives, points, triangles, shapes, material, attributes; and the marks _PART inside the draw `head` where it holds one.  python3 men_teeth.py <glb>..."""
import json, struct, sys, hashlib
import numpy as np
def load(p):
    d = open(p, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; return json.loads(d[20:20 + n]), d[20 + n + 8:], len(d), hashlib.sha256(d).hexdigest()[:8]
def acc(g, b, i):
    a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; nc = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]; dt = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}[a['componentType']]
    st = v.get('byteStride') or np.dtype(dt).itemsize * nc; o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    return np.stack([np.frombuffer(b, dt, nc, o + k * st) for k in range(a['count'])]) if st != np.dtype(dt).itemsize * nc else np.frombuffer(b, dt, a['count'] * nc, o).reshape(a['count'], nc)
for p in sys.argv[1:]:
    g, b, sz, sh = load(p); par = {}
    for i, n in enumerate(g['nodes']):
        for c in n.get('children', []): par[c] = n.get('name', '#%d' % i)
    print('== %s %s %d B; materials %d: %s' % (p.split('/')[-1], sh, sz, len(g.get('materials', [])), ', '.join(m.get('name', '?') for m in g.get('materials', []))))
    nd = [(i, n) for i, n in enumerate(g['nodes']) if 'mesh' in n]; print('  draws (nodes with a mesh): %d' % len(nd))
    for i, n in nd:
        m = g['meshes'][n['mesh']]; A = g['accessors']
        for k, pr in enumerate(m['primitives']):
            mv = sorted(x for x in ('translation', 'rotation', 'scale', 'matrix') if x in n); tn = m.get('extras', {}).get('targetNames', [])
            line = '  %s%s: parent %s; node moves %s; primitives %d; points %d; triangles %d; shapes %d; material %s; attributes %s; extras %s' % (n.get('name'), '' if len(m['primitives']) == 1 else '[%d]' % k, par.get(i, 'none'), ','.join(mv) or '0', len(m['primitives']), A[pr['attributes']['POSITION']]['count'], A[pr['indices']]['count'] // 3, len(pr.get('targets', [])), g['materials'][pr['material']].get('name') if 'material' in pr else None, ','.join(sorted(pr['attributes'])), ','.join(sorted(m.get('extras', {}))))
            print(line)
            if '_PART' in pr['attributes']:
                part = np.round(acc(g, b, pr['attributes']['_PART'])[:, 0].astype(float)).astype(int); F = acc(g, b, pr['indices']).reshape(-1, 3).astype(int); tp = part[F]
                print('     _PART marks in this draw: points %s; triangles all of one mark %s; triangles of mixed marks %d' % (dict(zip(*[x.tolist() for x in np.unique(part, return_counts=True)])), {int(k): int((tp == k).all(1).sum()) for k in np.unique(part)}, int((tp.min(1) != tp.max(1)).sum())))
