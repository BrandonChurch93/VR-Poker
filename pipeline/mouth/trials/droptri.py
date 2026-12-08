#!/usr/bin/env python3
"""droptri.py <head.glb> <out.glb> [mm]: B3011 (3), a proof by taking away: a /tmp copy of a head whose all-skin triangles with a longest edge that grows by over
<mm> (default 6) under jawOpen 0.45 with sal_laughUpperLip 1.0 are left out of the head's draw (stretch.py's count), or the triangles whose rows DROP names (DROP=12,40); LIST=1 prints each with its row. Never shipped."""
import sys, numpy as np, json, struct
src, dst = sys.argv[1:3]; lim = float(sys.argv[3]) if len(sys.argv) > 3 else 6.0
raw = open(src, 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8; bl = struct.unpack_from('<I', raw, 20 + jl)[0]; binb = bytearray(raw[b0:b0 + bl])
DT = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4'}; WD = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'VEC2': 2}
def rd(bvi, ct, n, w, off=0):
    bv = g['bufferViews'][bvi]; return np.frombuffer(bytes(binb), DT[ct], n * w, bv.get('byteOffset', 0) + off).reshape(-1, w).astype(float)
def acc(i):
    ac = g['accessors'][i]; w = WD[ac['type']]
    a = rd(ac['bufferView'], ac['componentType'], ac['count'], w, ac.get('byteOffset', 0)).copy() if 'bufferView' in ac else np.zeros((ac['count'], w))
    if 'sparse' in ac:
        s = ac['sparse']; ix = rd(s['indices']['bufferView'], s['indices']['componentType'], s['count'], 1, s['indices'].get('byteOffset', 0)).ravel().astype(int)
        a[ix] = rd(s['values']['bufferView'], ac['componentType'], s['count'], w, s['values'].get('byteOffset', 0))
    return a
head = [n for n in g['nodes'] if n.get('name') == 'head'][0]; m = g['meshes'][head['mesh']]; pr = m['primitives'][0]; names = m['extras']['targetNames']
P = acc(pr['attributes']['POSITION']); part = acc(pr['attributes']['_PART']).ravel().round().astype(int); I = acc(pr['indices']).reshape(-1, 3).astype(np.uint32)
Q = P + 0.45 * acc(pr['targets'][names.index('jawOpen')]['POSITION']) + (acc(pr['targets'][names.index('sal_laughUpperLip')]['POSITION']) if 'sal_laughUpperLip' in names else 0)
def longest(X): return np.max([np.linalg.norm(X[I[:, a]] - X[I[:, b]], axis=1) for a, b in ((0, 1), (1, 2), (2, 0))], 0)
import os
grow = (longest(Q) - longest(P)) * 1000; out = (part[I] == 0).all(1) & (grow > lim)
if os.environ.get('DROP'):
    out = np.zeros(len(I), bool); out[[int(v) for v in os.environ['DROP'].split(',')]] = True
if os.environ.get('LIST'):
    for t in np.nonzero(out)[0]: print('TRI', int(t), [int(v) for v in I[t]], 'grows %.1f mm' % grow[t], 'rest x %.1f y %.1f z %.1f mm' % tuple(P[I[t]].mean(0) * 1000), 'posed y %.1f' % (Q[I[t]].mean(0)[1] * 1000))
keep = I[~out].copy()
while len(binb) % 4: binb.append(0)
off = len(binb); binb.extend(keep.tobytes()); g['bufferViews'].append({'buffer': 0, 'byteOffset': off, 'byteLength': keep.nbytes, 'target': 34963})
g['accessors'].append({'bufferView': len(g['bufferViews']) - 1, 'componentType': 5125, 'count': int(keep.size), 'type': 'SCALAR'}); pr['indices'] = len(g['accessors']) - 1
while len(binb) % 4: binb.append(0)
g['buffers'][0]['byteLength'] = len(binb); js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
open(dst, 'wb').write(b'glTF' + struct.pack('<II', 2, 12 + 8 + len(js) + 8 + len(binb)) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(binb)) + b'BIN\x00' + bytes(binb))
print(f"droptri: {int(out.sum())} all-skin triangles left out of {len(I)}: {[[int(v) for v in t] for t in I[out]]}")
