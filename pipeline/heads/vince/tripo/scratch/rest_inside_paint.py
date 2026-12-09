#!/usr/bin/env python3
"""rest_inside_paint.py <head.glb> <out.glb>: paint Q of rest_lips_close.bars.txt A3 (the inside alone at rest).
The body is lip_crest_paint.py's (the mouth's builder's maskloop.py) with three things left out or added, so that on
the still a px off the skin's flat grey between the lips is a part of the mouth or nothing, and never the seam's blue,
the loop's orange, the cyan of skin seen from behind, or the toothpick:
  the head's draw is given an unlit material and each of its points one flat colour by _PART alone (0 skin grey, 1 red,
  2 green, 3 yellow, 4 magenta, 5 white; 6 hair and 7 brow, which lip_crest_paint.py paints orange and purple, grey as
  the skin: they are no part of the mouth); the lip loop and the skin named behind the lips stay the skin's grey;
  NO skin turned round is drawn: the second draw of the paint is kept in the file (with one draw alone on the node
  `head` the page of the merge c697548f drew no head and no toothpick at all: MEASURED on pair n's film still from
  seat1, 7:25 AM MT Dec 9, the paint as first committed at 08e10f80) but its list is ONE triangle of no area (point 0
  three times), so it draws no px; the material is one-sided, as the paint's;
  the toothpick's draw is given an unlit material of its own (mask_stick) and the same grey on every point.
A tool of the proof, never shipped. It reads its first word and writes its second; it writes nothing else."""
import sys, json, struct, numpy as np
src, dst = sys.argv[1:3]
raw = open(src, 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
bl = struct.unpack_from('<I', raw, 20 + jl)[0]; binb = bytearray(raw[b0:b0 + bl])
head = [n for n in g['nodes'] if n.get('name') == 'head'][0]; mesh = g['meshes'][head['mesh']]; pr = mesh['primitives'][0]
def acc(i):
    ac = g['accessors'][i]; bv = g['bufferViews'][ac['bufferView']]; off = bv.get('byteOffset', 0) + ac.get('byteOffset', 0)
    dt = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4'}[ac['componentType']]; w = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'VEC2': 2}[ac['type']]
    return np.frombuffer(bytes(binb), dt, ac['count'] * w, off).reshape(-1, w)
part = acc(pr['attributes']['_PART']).ravel().round().astype(int); n = len(part)
pal = np.array([[128, 128, 128], [255, 0, 0], [0, 255, 0], [255, 255, 0], [255, 0, 255], [255, 255, 255], [128, 128, 128], [128, 128, 128]], np.uint8)  # 6 hair and 7 brow (the head's builder's parts, not the mouth's): the skin's grey
names = {**head.get('extras', {}), **mesh.get('extras', {})}.get('partNumbers', {})
assert part.min() >= 0 and part.max() <= 7 and all(names.get(k) == v for k, v in (('hair', 6), ('brow', 7)) if part.max() > 5), 'a part the paint does not know'
colA = np.concatenate([pal[part], np.full((n, 1), 255, np.uint8)], 1)
def add(data, target=None):
    while len(binb) % 4: binb.append(0)
    off = len(binb); binb.extend(data); bv = {'buffer': 0, 'byteOffset': off, 'byteLength': len(data)}
    if target: bv['target'] = target
    g['bufferViews'].append(bv); return len(g['bufferViews']) - 1
def accessor(bv, ct, count, typ, norm=False):
    a = {'bufferView': bv, 'componentType': ct, 'count': count, 'type': typ}
    if norm: a['normalized'] = True
    g['accessors'].append(a); return len(g['accessors']) - 1
aA = accessor(add(colA.tobytes(), 34962), 5121, n, 'VEC4', True); aI = accessor(add(np.zeros(3, np.uint32).tobytes(), 34963), 5125, 3, 'SCALAR')
for nm in ('mask_head_front', 'mask_head_behind', 'mask_stick'):
    g['materials'].append({'name': nm, 'doubleSided': False, 'pbrMetallicRoughness': {'baseColorFactor': [1, 1, 1, 1], 'metallicFactor': 0, 'roughnessFactor': 1}, 'extensions': {'KHR_materials_unlit': {}}})
used = g.setdefault('extensionsUsed', [])
if 'KHR_materials_unlit' not in used: used.append('KHR_materials_unlit')
k = len(g['materials']) - 3
pr['material'] = k; pr['attributes']['COLOR_0'] = aA; pr['attributes'].pop('TEXCOORD_0', None)
p2 = {'attributes': {q: v for q, v in pr['attributes'].items()}, 'indices': aI, 'material': k + 1, 'mode': pr.get('mode', 4)}
if 'targets' in pr: p2['targets'] = pr['targets']
mesh['primitives'].append(p2)
stick = [nd for nd in g['nodes'] if nd.get('name') == 'toothpick']; sticks = 0
for nd in stick:
    for p in g['meshes'][nd['mesh']]['primitives']:
        m = g['accessors'][p['attributes']['POSITION']]['count']; sticks += m
        p['attributes']['COLOR_0'] = accessor(add(np.tile(np.array([128, 128, 128, 255], np.uint8), (m, 1)).tobytes(), 34962), 5121, m, 'VEC4', True)
        p['material'] = k + 2; p['attributes'].pop('TEXCOORD_0', None)
while len(binb) % 4: binb.append(0)
g['buffers'][0]['byteLength'] = len(binb)
js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
out = b'glTF' + struct.pack('<II', 2, 12 + 8 + len(js) + 8 + len(binb)) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(binb)) + b'BIN\x00' + bytes(binb)
open(dst, 'wb').write(out)
print(json.dumps({'paint': 'Q', 'points': int(n), 'byPart': {str(p): int((part == p).sum()) for p in range(8)}, 'toothpickNodes': len(stick), 'toothpickPointsPaintedGrey': int(sticks), 'secondDrawOfTheSkinTurnedRound': False, 'secondDrawKeptWithOneTriangleOfNoArea': True, 'out': dst}))
