#!/usr/bin/env python3
"""maskloop.py <head.glb> <out.glb>: maskhead.py with one thing more for B2676 (4): the skin's points that stand on a point of the piece (the lip loop, where the piece is sewn to the head) are painted orange, so that a still shows whether a red patch at the lip is the head's skin at the seam (orange running to grey over one ring of triangles), skin further out (grey) or the piece. A head file for a px mask of what an opening shows. The head's draw is given an unlit
material and each of its points one flat colour by _PART (0 skin grey, 1 red, 2 green, 3 yellow, 4 magenta, 5 white),
and a second draw is added on the same points with every all-skin triangle turned round, unlit cyan: it is drawn only
where the skin is seen from behind (the game draws the head's front faces only). A tool of the proof, never shipped."""
import sys, json, struct, numpy as np
src, dst = sys.argv[1:3]
raw = open(src, 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
bl = struct.unpack_from('<I', raw, 20 + jl)[0]; binb = bytearray(raw[b0:b0 + bl])
head = [n for n in g['nodes'] if n.get('name') == 'head'][0]; mesh = g['meshes'][head['mesh']]; pr = mesh['primitives'][0]
def acc(i):
    ac = g['accessors'][i]; bv = g['bufferViews'][ac['bufferView']]; off = bv.get('byteOffset', 0) + ac.get('byteOffset', 0)
    dt = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4'}[ac['componentType']]; w = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'VEC2': 2}[ac['type']]
    return np.frombuffer(bytes(binb), dt, ac['count'] * w, off).reshape(-1, w)
part = acc(pr['attributes']['_PART']).ravel().round().astype(int); I = acc(pr['indices']).reshape(-1, 3).astype(np.uint32); n = len(part)
pal = np.array([[128, 128, 128], [255, 0, 0], [0, 255, 0], [255, 255, 0], [255, 0, 255], [255, 255, 255], [255, 128, 0], [128, 0, 255], [0, 0, 255]], np.uint8)  # 6 orange, 7 purple: parts a head's builder adds beyond the mouth's five
P = acc(pr['attributes']['POSITION']).astype(float); from scipy.spatial import cKDTree
near = cKDTree(P[part != 0]).query(P, distance_upper_bound=1e-5)[0] < 1e-5; loop = near & (part == 0); partB = part.copy(); partB[loop] = 6
sb = np.array({**head.get('extras', {}), **mesh.get('extras', {})}['skinBehindTheLips'], int); sb = sb[partB[sb] == 0]; partB[sb] = 8; print('MASKMINE: the skin the head file names behind the lips (extras.skinBehindTheLips), painted blue:', len(sb), 'points')
print('MASKLOOP: skin points that stand on a point of the piece (the lip loop):', int(loop.sum()), 'of', int((part == 0).sum()), 'skin points; painted orange')
colA = np.concatenate([pal[partB], np.full((n, 1), 255, np.uint8)], 1)
colB = np.tile(np.array([0, 255, 255, 255], np.uint8), (n, 1))
skin = (part[I] == 0).all(1); flip = I[skin][:, [0, 2, 1]].copy()
def add(data, target=None):
    while len(binb) % 4: binb.append(0)
    off = len(binb); binb.extend(data); bv = {'buffer': 0, 'byteOffset': off, 'byteLength': len(data)}
    if target: bv['target'] = target
    g['bufferViews'].append(bv); return len(g['bufferViews']) - 1
def accessor(bv, ct, count, typ, norm=False):
    a = {'bufferView': bv, 'componentType': ct, 'count': count, 'type': typ}
    if norm: a['normalized'] = True
    g['accessors'].append(a); return len(g['accessors']) - 1
aA = accessor(add(colA.tobytes(), 34962), 5121, n, 'VEC4', True); aB = accessor(add(colB.tobytes(), 34962), 5121, n, 'VEC4', True)
aI = accessor(add(flip.tobytes(), 34963), 5125, flip.size, 'SCALAR')
for nm in ('mask_head_front', 'mask_head_behind'):
    g['materials'].append({'name': nm, 'doubleSided': False, 'pbrMetallicRoughness': {'baseColorFactor': [1, 1, 1, 1], 'metallicFactor': 0, 'roughnessFactor': 1}, 'extensions': {'KHR_materials_unlit': {}}})
used = g.setdefault('extensionsUsed', [])
if 'KHR_materials_unlit' not in used: used.append('KHR_materials_unlit')
k = len(g['materials']) - 2
pr['material'] = k; pr['attributes']['COLOR_0'] = aA; pr['attributes'].pop('TEXCOORD_0', None)
p2 = {'attributes': {q: v for q, v in pr['attributes'].items()}, 'indices': aI, 'material': k + 1, 'mode': pr.get('mode', 4)}
p2['attributes']['COLOR_0'] = aB
if 'targets' in pr: p2['targets'] = pr['targets']
mesh['primitives'].append(p2)
while len(binb) % 4: binb.append(0)
g['buffers'][0]['byteLength'] = len(binb)
js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
out = b'glTF' + struct.pack('<II', 2, 12 + 8 + len(js) + 8 + len(binb)) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(binb)) + b'BIN\x00' + bytes(binb)
open(dst, 'wb').write(out)
print(json.dumps({'points': int(n), 'triangles': int(len(I)), 'skinTrianglesTurnedRound': int(skin.sum()), 'byPart': {str(p): int((part == p).sum()) for p in range(6)}, 'out': dst}))
