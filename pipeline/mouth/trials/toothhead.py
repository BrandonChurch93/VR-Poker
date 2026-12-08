#!/usr/bin/env python3
"""toothhead.py <maskhead.py's out.glb> <out.glb> [part]: a head for the proof of a count of teeth (the readers' find (h) 8 on sheet m228: 'more teeth show in the
upper row, 7-8 counted against 5'). In maskhead.py's head every point of the upper row (_PART 1; or the part named) is one red; here each joined piece of that
part's triangles (points at one place taken as one: each tooth is a piece of its own) gets a flat colour of its own, in the order of the pieces' middle x.
Prints the pieces, their middle x in mm, their triangles and the colour stored. Nothing else changed. A tool of the proof, never shipped."""
import sys, json, struct, numpy as np
src, dst = sys.argv[1:3]; P = int(sys.argv[3]) if len(sys.argv) > 3 else 1
raw = open(src, 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8; bl = struct.unpack_from('<I', raw, 20 + jl)[0]; binb = bytearray(raw[b0:b0 + bl])
def view(i):
    a = g['accessors'][i]; bv = g['bufferViews'][a['bufferView']]; assert not bv.get('byteStride'), 'a strided view'; n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
    dt = {5120: 'i1', 5121: 'u1', 5122: 'i2', 5123: 'u2', 5125: 'u4', 5126: 'f4'}[a['componentType']]; off = bv.get('byteOffset', 0) + a.get('byteOffset', 0); return off, dt, a['count'], n
def arr(i): off, dt, c, n = view(i); return np.frombuffer(bytes(binb), dt, c * n, off).reshape(c, n)
head = [n for n in g['nodes'] if n.get('name') == 'head'][0]; pr = g['meshes'][head['mesh']]['primitives'][0]
pos = arr(pr['attributes']['POSITION']); part = arr(pr['attributes']['_PART']).reshape(-1).astype(int); idx = arr(pr['indices']).reshape(-1, 3); t = idx[(part[idx] == P).all(1)]
rep = np.arange(len(pos)); key = {}
for i in np.unique(t): rep[i] = key.setdefault(tuple(np.round(pos[i], 5)), i)
par = {}
def f(x):
    while par.setdefault(x, x) != x: par[x] = par[par[x]]; x = par[x]
    return x
for tri in t:
    r = [f(int(rep[v])) for v in tri]; par[r[1]] = r[0]; par[f(r[2])] = f(r[0])
comps = {}
for tri in t: comps.setdefault(f(int(rep[tri[0]])), set()).update(int(v) for v in tri)
tris = {}
for tri in t: tris[f(int(rep[tri[0]]))] = tris.get(f(int(rep[tri[0]])), 0) + 1
order = sorted(comps, key=lambda k: float(pos[sorted(comps[k])][:, 0].mean()))
COL = [(255, 0, 0), (0, 0, 255), (255, 110, 0), (0, 110, 255), (130, 0, 255), (255, 0, 110), (110, 50, 0), (0, 50, 130), (60, 0, 130), (130, 0, 50), (190, 0, 190), (40, 40, 40), (90, 0, 0), (0, 0, 90), (200, 80, 80), (80, 80, 200)]
assert len(order) <= len(COL), f'{len(order)} pieces, {len(COL)} colours'
off, dt, c, n = view(pr['attributes']['COLOR_0']); assert dt == 'u1' and n == 4; col = np.frombuffer(bytes(binb), 'u1', c * 4, off).reshape(c, 4).copy(); out = []
for j, k in enumerate(order):
    pts = sorted(comps[k]); col[pts, :3] = COL[j]; out.append({'tooth': j + 1, 'middleXmm': round(float(pos[pts][:, 0].mean()) * 1000, 1), 'triangles': tris[k], 'points': len(pts), 'stored': COL[j]})
binb[off:off + c * 4] = col.tobytes(); js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
open(dst, 'wb').write(b'glTF' + struct.pack('<II', 2, 12 + 8 + len(js) + 8 + len(binb)) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(binb)) + b'BIN\x00' + bytes(binb))
print(json.dumps({'part': P, 'pieces': len(order), 'teeth': out, 'out': dst}))
