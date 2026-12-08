#!/usr/bin/env python3
"""maskhead.py <head.glb> <out.glb>: (env MASKNOSKIN=1, B2890 (1): every all-skin triangle is left out of the first draw and the second draw is not added, so the
still shows the piece alone where the skin would hide it: what of a row the lips cover is the row's px in this still less its px in the usual mask's still.)
 a head file for a px mask of what an opening shows. The head's draw is given an unlit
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
pal = np.array([[128, 128, 128], [255, 0, 0], [0, 255, 0], [255, 255, 0], [255, 0, 255], [255, 255, 255], [255, 128, 0], [128, 0, 255]], np.uint8)  # 6 orange, 7 purple: parts a head's builder adds beyond the mouth's five
colA = np.concatenate([pal[part], np.full((n, 1), 255, np.uint8)], 1)
# maskhollow.py (B3080 (3)): the hollow's points told apart: the lip loop's copies (the last `loopPoints` points of the draw, mesh.extras.mouthInside; they carry
# the lip's own colour and normal) orange; the hollow's own points that hollowShade lifts by more than half its run (rest height under HOLLOWMID mm) purple; the
# rest of the hollow's own points white.
import os
Lp = int(mesh['extras']['mouthInside']['loopPoints']); P = acc(pr['attributes']['POSITION']); mid = float(os.environ.get('HOLLOWMID', '-123')) / 1000
loop = np.zeros(n, bool); loop[n - Lp:] = True; assert (part[loop] == 5).all(), 'the last loopPoints points are not all part 5'
low = (part == 5) & ~loop & (P[:, 1] < mid)
colA[loop, :3] = [255, 128, 0]; colA[low, :3] = [128, 0, 255]
print('hollow told apart: loop copies', int(loop.sum()), '; own points lifted over half', int(low.sum()), '; own points other', int(((part == 5) & ~loop & ~low).sum()))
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
NOSKIN = __import__('os').environ.get('MASKNOSKIN') == '1'
if NOSKIN: keep = I[~skin].copy(); pr['indices'] = accessor(add(keep.tobytes(), 34963), 5125, keep.size, 'SCALAR')
for nm in ('mask_head_front', 'mask_head_behind'):
    g['materials'].append({'name': nm, 'doubleSided': False, 'pbrMetallicRoughness': {'baseColorFactor': [1, 1, 1, 1], 'metallicFactor': 0, 'roughnessFactor': 1}, 'extensions': {'KHR_materials_unlit': {}}})
used = g.setdefault('extensionsUsed', [])
if 'KHR_materials_unlit' not in used: used.append('KHR_materials_unlit')
k = len(g['materials']) - 2
pr['material'] = k; pr['attributes']['COLOR_0'] = aA; pr['attributes'].pop('TEXCOORD_0', None)
p2 = {'attributes': {q: v for q, v in pr['attributes'].items()}, 'indices': aI, 'material': k + 1, 'mode': pr.get('mode', 4)}
p2['attributes']['COLOR_0'] = aB
if 'targets' in pr: p2['targets'] = pr['targets']
if not NOSKIN: mesh['primitives'].append(p2)
while len(binb) % 4: binb.append(0)
g['buffers'][0]['byteLength'] = len(binb)
js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
out = b'glTF' + struct.pack('<II', 2, 12 + 8 + len(js) + 8 + len(binb)) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(binb)) + b'BIN\x00' + bytes(binb)
open(dst, 'wb').write(out)
print(json.dumps({'points': int(n), 'triangles': int(len(I)), 'skinTrianglesTurnedRound': int(skin.sum()), 'byPart': {str(p): int((part == p).sum()) for p in range(6)}, 'out': dst}))
