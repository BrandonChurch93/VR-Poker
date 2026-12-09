"""lmpaint.py <head.glb> <out.glb> <idx:rrggbb,...>: scratch: all black, the named skin points (and their twins at the same place) in a flat colour."""
import sys, json, struct, numpy as np
src, dst, spec = sys.argv[1:4]
raw = open(src, 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
bl = struct.unpack_from('<I', raw, 20 + jl)[0]; binb = bytearray(raw[b0:b0 + bl])
head = [n for n in g['nodes'] if n.get('name') == 'head'][0]; mesh = g['meshes'][head['mesh']]; pr = mesh['primitives'][0]
ac = g['accessors'][pr['attributes']['POSITION']]; bv = g['bufferViews'][ac['bufferView']]; n = ac['count']
P = np.frombuffer(bytes(binb), '<f4', n * 3, bv.get('byteOffset', 0) + ac.get('byteOffset', 0)).reshape(-1, 3).astype(float)
col = np.zeros((n, 4), np.uint8); col[:, 3] = 255
for s in spec.split(','):
    i, c = s.split(':'); i = int(i); tw = np.nonzero(np.abs(P - P[i]).max(1) < 1e-6)[0]; col[tw, :3] = [int(c[k:k + 2], 16) for k in (0, 2, 4)]
def add(data, target=None):
    while len(binb) % 4: binb.append(0)
    off = len(binb); binb.extend(data); b = {'buffer': 0, 'byteOffset': off, 'byteLength': len(data)}
    if target: b['target'] = target
    g['bufferViews'].append(b); return len(g['bufferViews']) - 1
g['accessors'].append({'bufferView': add(col.tobytes(), 34962), 'componentType': 5121, 'count': n, 'type': 'VEC4', 'normalized': True}); aA = len(g['accessors']) - 1
g['materials'].append({'name': 'lm_paint', 'doubleSided': False, 'pbrMetallicRoughness': {'baseColorFactor': [1, 1, 1, 1], 'metallicFactor': 0, 'roughnessFactor': 1}, 'extensions': {'KHR_materials_unlit': {}}})
used = g.setdefault('extensionsUsed', [])
if 'KHR_materials_unlit' not in used: used.append('KHR_materials_unlit')
pr['material'] = len(g['materials']) - 1; pr['attributes']['COLOR_0'] = aA; pr['attributes'].pop('TEXCOORD_0', None)
while len(binb) % 4: binb.append(0)
g['buffers'][0]['byteLength'] = len(binb)
js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
open(dst, 'wb').write(b'glTF' + struct.pack('<II', 2, 12 + 8 + len(js) + 8 + len(binb)) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(binb)) + b'BIN\x00' + bytes(binb))
