#!/usr/bin/env python3
"""tri_paint.py <head.glb> <out.glb>: the paint of flat_patch_row's row (lead's B3298 (3): px whose shade steps across one
triangle's edge). The head's draw is given the unlit material of lip_crest_paint.py; the triangles of the upper lip's skin
before the line (lip_teeth_row.py's upper lip: the skin, not behind the lips, that at rest stands over the upper line's own
points by no more than lipOverTheLineMostM, between that line's ends, before frontZOverM) are taken out of the head's
draw and laid again as a draw of their own with three points to each triangle, every triangle one flat colour of six
(red, green, blue, yellow, magenta, cyan), so that two triangles that share an edge never share a colour. Every other
point is painted black. The shapes go with the new points, so the faces drive them as they drive the head.
A tool of the proof, never shipped."""
import sys, json, struct, numpy as np
sys.dont_write_bytecode = True
K = {"lipOverTheLineMostM": 0.03, "lineNotWithTheJawM": 0.008, "frontZOverM": 0.02, "seatYawDeg": -17.8, "seatPitchDeg": 4.2}
src, dst = sys.argv[1:3]
raw = open(src, 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
bl = struct.unpack_from('<I', raw, 20 + jl)[0]; binb = bytearray(raw[b0:b0 + bl])
head = [n for n in g['nodes'] if n.get('name') == 'head'][0]; mesh = g['meshes'][head['mesh']]; pr = mesh['primitives'][0]; ex = {**head.get('extras', {}), **mesh.get('extras', {})}
DT = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4'}; W = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'VEC2': 2}
def acc(i):
    ac = g['accessors'][i]; n = ac['count']; w = W[ac['type']]; out = np.zeros((n, w))
    if 'bufferView' in ac:
        bv = g['bufferViews'][ac['bufferView']]; out = np.frombuffer(bytes(binb), DT[ac['componentType']], n * w, bv.get('byteOffset', 0) + ac.get('byteOffset', 0)).reshape(-1, w).astype(float).copy()
    if 'sparse' in ac:
        sp = ac['sparse']; bi = g['bufferViews'][sp['indices']['bufferView']]; bv = g['bufferViews'][sp['values']['bufferView']]
        ix = np.frombuffer(bytes(binb), DT[sp['indices']['componentType']], sp['count'], bi.get('byteOffset', 0) + sp['indices'].get('byteOffset', 0)).astype(int)
        out[ix] = np.frombuffer(bytes(binb), '<f4', sp['count'] * w, bv.get('byteOffset', 0) + sp['values'].get('byteOffset', 0)).reshape(-1, w)
    return out
P = acc(pr['attributes']['POSITION']); N = acc(pr['attributes']['NORMAL']); part = acc(pr['attributes']['_PART']).ravel().round().astype(int); tri = acc(pr['indices']).reshape(-1, 3).astype(int); n = len(P)
names = list(mesh['extras']['targetNames']); T = [acc(t['POSITION']) for t in pr['targets']]; J = T[names.index('jawOpen')]
ya, pa = np.radians([K['seatYawDeg'], K['seatPitchDeg']]); v = np.array([np.sin(ya) * np.cos(pa), np.sin(pa), np.cos(ya) * np.cos(pa)]); r = np.cross([0, 1, 0], v); r /= np.linalg.norm(r); u = np.cross(v, r)
sb = np.zeros(n, bool); sb[np.array(ex['skinBehindTheLips'], int)] = True; sb &= part == 0
key = {}; grp = np.arange(n)
for i in np.nonzero(part == 0)[0]: grp[i] = key.setdefault(tuple(np.round(P[i] * 1e6).astype(np.int64)), i)
sbg = np.zeros(n, bool); np.logical_or.at(sbg, grp, sb); skin = (part[tri] == 0).all(1); ts = tri[skin]; G = grp[ts]; mixed = G[sbg[G].any(1) & ~sbg[G].all(1)]
line = np.zeros(n, bool); line[mixed.ravel()] = True; line &= sbg
UL = np.nonzero(line & (J[:, 1] >= -K['lineNotWithTheJawM']))[0]; rx = P @ r; ry = P @ u; o = np.argsort(rx[UL]); hr = ry - np.interp(rx, rx[UL][o], ry[UL][o])
upper = (part == 0) & ~sbg[grp] & (hr > 0) & (hr < K['lipOverTheLineMostM']) & (rx > rx[UL].min()) & (rx < rx[UL].max()) & (P[:, 2] > K['frontZOverM'])
lipT = skin & upper[tri].all(1); L = tri[lipT]; m = len(L)
# six colours, no two triangles that share an edge alike (places taken as one across a seam)
E = {}; GL = grp[L]
for t in range(m):
    for a, b in ((0, 1), (1, 2), (2, 0)): E.setdefault(tuple(sorted((GL[t, a], GL[t, b]))), []).append(t)
nb = [set() for _ in range(m)]
for ts_ in E.values():
    for a in ts_:
        for b in ts_:
            if a != b: nb[a].add(b)
col = np.full(m, -1)
for t in np.argsort([-len(x) for x in nb], kind='stable'):
    used = {col[x] for x in nb[t]}; col[t] = next(c for c in range(6) if c not in used)
pal = np.array([[255, 0, 0], [0, 255, 0], [0, 0, 255], [255, 255, 0], [255, 0, 255], [0, 255, 255]], np.uint8)
def add(data, target=None):
    while len(binb) % 4: binb.append(0)
    off = len(binb); binb.extend(data); bv = {'buffer': 0, 'byteOffset': off, 'byteLength': len(data)}
    if target: bv['target'] = target
    g['bufferViews'].append(bv); return len(g['bufferViews']) - 1
def accessor(bv, ct, count, typ, norm=False, mm=None):
    a = {'bufferView': bv, 'componentType': ct, 'count': count, 'type': typ}
    if norm: a['normalized'] = True
    if mm is not None: a['min'] = [float(x) for x in mm.min(0)]; a['max'] = [float(x) for x in mm.max(0)]
    g['accessors'].append(a); return len(g['accessors']) - 1
F = L.ravel(); k3 = 3 * m
colA = np.concatenate([np.zeros((n, 3), np.uint8), np.full((n, 1), 255, np.uint8)], 1); colL = np.concatenate([np.repeat(pal[col], 3, 0), np.full((k3, 1), 255, np.uint8)], 1)
g['materials'].append({'name': 'mask_head_front', 'doubleSided': False, 'pbrMetallicRoughness': {'baseColorFactor': [1, 1, 1, 1], 'metallicFactor': 0, 'roughnessFactor': 1}, 'extensions': {'KHR_materials_unlit': {}}})
used = g.setdefault('extensionsUsed', [])
if 'KHR_materials_unlit' not in used: used.append('KHR_materials_unlit')
k = len(g['materials']) - 1
pr['material'] = k; pr['attributes']['COLOR_0'] = accessor(add(colA.tobytes(), 34962), 5121, n, 'VEC4', True); pr['attributes'].pop('TEXCOORD_0', None)
pr['indices'] = accessor(add(tri[~lipT].astype('<u4').tobytes(), 34963), 5125, int((~lipT).sum()) * 3, 'SCALAR')
f4 = lambda a: np.ascontiguousarray(a, '<f4')
p2 = {'attributes': {'POSITION': accessor(add(f4(P[F]).tobytes(), 34962), 5126, k3, 'VEC3', mm=P[F]), 'NORMAL': accessor(add(f4(N[F]).tobytes(), 34962), 5126, k3, 'VEC3'),
                     'COLOR_0': accessor(add(colL.tobytes(), 34962), 5121, k3, 'VEC4', True), '_PART': accessor(add(f4(np.zeros(k3)).tobytes(), 34962), 5126, k3, 'SCALAR')},
      'indices': accessor(add(np.arange(k3, dtype='<u4').tobytes(), 34963), 5125, k3, 'SCALAR'), 'material': k, 'mode': 4,
      'targets': [{'POSITION': accessor(add(f4(t[F]).tobytes()), 5126, k3, 'VEC3', mm=t[F])} for t in T]}
mesh['primitives'].append(p2)
while len(binb) % 4: binb.append(0)
g['buffers'][0]['byteLength'] = len(binb)
js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
out = b'glTF' + struct.pack('<II', 2, 12 + 8 + len(js) + 8 + len(binb)) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(binb)) + b'BIN\x00' + bytes(binb)
open(dst, 'wb').write(out)
print(json.dumps({'points': int(n), 'triangles': int(len(tri)), 'trianglesOfTheUpperLip': int(m), 'byColour': [int((col == c).sum()) for c in range(6)], 'bytes': len(out), 'out': dst}))
