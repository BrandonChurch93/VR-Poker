"""file_diff.py <first.glb> <last.glb>: what differs between two of Vince's film head files, in counts (lead's B5343 (4)); a read.
As it ran at 2:02 PM, Dec 9 on blob c7ad6fb5 (fetched by the API into /tmp, deleted after) against the placed ce2108cb; rows in Report 55.
Printed: each picture's bytes and sha256 head; the normal picture's px that differ; per attribute of the head the points that differ;
whether the triangles are equal; the shapes whose moves differ and on how many points; whether materials, textures and samplers are equal."""
import sys, json, struct, io, hashlib, numpy as np
from PIL import Image
def rd(p):
    raw = open(p, 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; return raw, json.loads(raw[20:20 + jl]), 20 + jl + 8
A = rd(sys.argv[1]); B = rd(sys.argv[2]); DT = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4'}; W = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'VEC2': 2}
def ib(X, i):
    raw, g, b0 = X; bv = g['bufferViews'][g['images'][i]['bufferView']]; return raw[b0 + bv.get('byteOffset', 0):b0 + bv.get('byteOffset', 0) + bv['byteLength']]
for nm, X in (('first', A), ('last', B)):
    print(nm, 'bytes', len(X[0]), 'nodes', [n.get('name') for n in X[1]['nodes']], 'materials', len(X[1]['materials']), 'accessors', len(X[1]['accessors']))
    for i, im in enumerate(X[1]['images']): print('   image', i, im.get('name'), im.get('mimeType'), len(ib(X, i)), 'B sha256', hashlib.sha256(ib(X, i)).hexdigest()[:12])
print('materials equal:', A[1]['materials'] == B[1]['materials'], '| textures equal:', A[1].get('textures') == B[1].get('textures'), '| samplers equal:', A[1].get('samplers') == B[1].get('samplers'))
for i in range(len(A[1]['images'])):
    if ib(A, i) != ib(B, i):
        a, b = (np.asarray(Image.open(io.BytesIO(ib(X, i))).convert('RGB')).astype(int) for X in (A, B)); d = np.abs(a - b).max(2); ys, xs = np.nonzero(d > 8)
        print('picture', i, a.shape, 'px that differ at all', int((d > 0).sum()), 'of', d.size, '; over 8', int((d > 8).sum()), '; greatest', int(d.max()), '; box of those over 8', [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if len(xs) else None)
def acc(X, i):
    raw, g, b0 = X; ac = g['accessors'][i]; n = ac['count']; w = W[ac['type']]; out = np.zeros((n, w))
    if 'bufferView' in ac:
        bv = g['bufferViews'][ac['bufferView']]; out = np.frombuffer(raw, DT[ac['componentType']], n * w, b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0)).reshape(n, w).astype(float).copy()
    if 'sparse' in ac:
        sp = ac['sparse']; bi = g['bufferViews'][sp['indices']['bufferView']]; bv = g['bufferViews'][sp['values']['bufferView']]
        ix = np.frombuffer(raw, DT[sp['indices']['componentType']], sp['count'], b0 + bi.get('byteOffset', 0) + sp['indices'].get('byteOffset', 0)).astype(int)
        out[ix] = np.frombuffer(raw, DT[ac['componentType']], sp['count'] * w, b0 + bv.get('byteOffset', 0) + sp['values'].get('byteOffset', 0)).reshape(-1, w)
    return out
ha, hb = ([n for n in X[1]['nodes'] if n.get('name') == 'head'][0] for X in (A, B)); pa = A[1]['meshes'][ha['mesh']]['primitives'][0]; pb = B[1]['meshes'][hb['mesh']]['primitives'][0]
for k in pa['attributes']:
    x = acc(A, pa['attributes'][k]); y = acc(B, pb['attributes'][k]); print(' attribute', k, 'points that differ', int((x != y).any(1).sum()), ('; greatest move %.5f m' % float(np.abs(x - y).max()) if k == 'POSITION' else ''))
print(' triangles equal', bool((acc(A, pa['indices']) == acc(B, pb['indices'])).all())); names = A[1]['meshes'][ha['mesh']]['extras']['targetNames']
ch = [(names[i], int((acc(A, ta['POSITION']) != acc(B, tb['POSITION'])).any(1).sum())) for i, (ta, tb) in enumerate(zip(pa['targets'], pb['targets']))]
print(' shapes whose moves differ', [c for c in ch if c[1]], 'of', len(names))
