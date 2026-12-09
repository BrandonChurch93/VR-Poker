#!/usr/bin/env python3
"""lip_crest_paint.py <head.glb> <out.glb>: the paint of lip_crest_lit.sh's row (lead's B2833 (1)). The body is the mouth's builder's
maskloop.py as he mailed it (sha256 8717dd16...520ddd), with one line more: the skin the head's file names in
extras.skinBehindTheLips is painted blue. His words on his tool: the head's draw is given an unlit material and each of its
points one flat colour by _PART (0 skin grey, 1 red, 2 green, 3 yellow, 4 magenta, 5 white); the skin's points that stand on a
point of the piece (the lip loop) are painted orange; a second draw is added on the same points with every all-skin triangle
turned round, unlit cyan: it is drawn only where the skin is seen from behind. A tool of the proof, never shipped.
A third word, for line_or_ring.sh (lead's B3058 (3)): 'ring' paints the line's own points (lip_shade.py's) as the skin before the
line, so that blue stands on the points behind them alone; 'line' paints them alone blue."""
import sys, json, struct, numpy as np
src, dst = sys.argv[1:3]; only = sys.argv[3] if len(sys.argv) > 3 else None  # 'ring': the line's own points are painted as the skin before; 'line': they alone are painted blue (line_or_ring.sh)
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
sb = np.array({**head.get('extras', {}), **mesh.get('extras', {})}['skinBehindTheLips'], int); sb = sb[partB[sb] == 0]
if only:
    key = {}; grp = np.arange(n); m = np.zeros(n, bool); m[np.array({**head.get('extras', {}), **mesh.get('extras', {})}['skinBehindTheLips'], int)] = True; m &= part == 0
    for i in np.nonzero(part == 0)[0]: grp[i] = key.setdefault(tuple(np.round(P[i] * 1e6).astype(np.int64)), i)
    sbg = np.zeros(n, bool); np.logical_or.at(sbg, grp, m); G = grp[I[(part[I] == 0).all(1)].astype(int)]; mixed = G[sbg[G].any(1) & ~sbg[G].all(1)]
    line = np.zeros(n, bool); line[mixed.ravel()] = True; line = line[grp] & sbg[grp] & (part == 0)  # the line's own points, as lip_shade.py finds them
    sb = sb[~line[sb]] if only == 'ring' else sb[line[sb]]; print('ONLY', only, len(sb), 'points painted blue')
partB[sb] = 8; print('MASKMINE: the skin the head file names behind the lips (extras.skinBehindTheLips), painted blue:', len(sb), 'points')
print('MASKLOOP: skin points that stand on a point of the piece (the lip loop):', int(loop.sum()), 'of', int((part == 0).sum()), 'skin points; painted orange')
colA = np.concatenate([pal[partB], np.full((n, 1), 255, np.uint8)], 1)
S = np.array({**head.get('extras', {}), **mesh.get('extras', {})}['skinBehindTheLips'], int); cen = P[S].mean(0); code = np.clip((P - cen) / 0.064 + 0.5, 0, 1); sk = part == 0
colA[sk, :3] = np.round(code[sk] * 255).astype(np.uint8); json.dump({'centre': cen.tolist(), 'spanM': 0.064}, open(dst + '.place.json', 'w')); print('PLACE', cen)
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
