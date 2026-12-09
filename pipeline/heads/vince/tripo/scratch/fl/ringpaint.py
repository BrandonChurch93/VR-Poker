"""ringpaint.py <head.glb> <out.glb>: scratch paint: skin by ring from the line where skin before the lips meets skin behind them."""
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
P = acc(pr['attributes']['POSITION']).astype(float)
sb = np.zeros(n, bool); sb[np.array({**head.get('extras', {}), **mesh.get('extras', {})}['skinBehindTheLips'], int)] = True; sb &= part == 0
# weld by place so that rings cross the net's seams
from scipy.spatial import cKDTree
skin = np.nonzero(part == 0)[0]; tr = cKDTree(P[skin]); grp = np.arange(n)
for a, b in tr.query_pairs(1e-6): grp[skin[b]] = grp[skin[a]] if grp[skin[a]] < grp[skin[b]] else grp[skin[b]]; 
for _ in range(4): grp = grp[grp]
T = I[(part[I] == 0).all(1)].astype(int); G = grp[T]
sbg = np.zeros(n, bool); np.logical_or.at(sbg, grp, sb)
cls = np.full(n, -1)  # by welded group
mixed = G[sbg[G].any(1) & ~sbg[G].all(1)]; m = np.zeros(n, bool); m[mixed.ravel()] = True
cls[m & ~sbg] = 0  # the front ring
cur = m & ~sbg; seen = cur.copy()
for k in range(1, 5):   # behind rings 1..4
    t = G[cur[G].any(1)]; nx = np.zeros(n, bool); nx[t.ravel()] = True; nx &= sbg & ~seen; cls[nx] = k; seen |= nx; cur = nx
cls[sbg & (cls < 0)] = 5
cur = m & ~sbg; t = G[cur[G].any(1)]; nx = np.zeros(n, bool); nx[t.ravel()] = True; nx &= ~sbg & ~cur; cls[nx] = 6
c = cls[grp]
pal = {-1: [128, 128, 128], 0: [255, 0, 0], 1: [0, 255, 0], 2: [0, 0, 255], 3: [255, 255, 0], 4: [255, 0, 255], 5: [0, 0, 0], 6: [0, 255, 255]}
col = np.zeros((n, 4), np.uint8); col[:, 3] = 255
for k, v in pal.items(): col[(part == 0) & (c == k), :3] = v
col[part == 1, :3] = 255; col[part == 2, :3] = [255, 128, 0]; col[part > 2, :3] = 255
print({k: int(((part == 0) & (c == k)).sum()) for k in pal})
def add(data, target=None):
    while len(binb) % 4: binb.append(0)
    off = len(binb); binb.extend(data); bv = {'buffer': 0, 'byteOffset': off, 'byteLength': len(data)}
    if target: bv['target'] = target
    g['bufferViews'].append(bv); return len(g['bufferViews']) - 1
g['accessors'].append({'bufferView': add(col.tobytes(), 34962), 'componentType': 5121, 'count': n, 'type': 'VEC4', 'normalized': True}); aA = len(g['accessors']) - 1
g['materials'].append({'name': 'ring_paint', 'doubleSided': False, 'pbrMetallicRoughness': {'baseColorFactor': [1, 1, 1, 1], 'metallicFactor': 0, 'roughnessFactor': 1}, 'extensions': {'KHR_materials_unlit': {}}})
used = g.setdefault('extensionsUsed', [])
if 'KHR_materials_unlit' not in used: used.append('KHR_materials_unlit')
pr['material'] = len(g['materials']) - 1; pr['attributes']['COLOR_0'] = aA; pr['attributes'].pop('TEXCOORD_0', None)
while len(binb) % 4: binb.append(0)
g['buffers'][0]['byteLength'] = len(binb)
js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
open(dst, 'wb').write(b'glTF' + struct.pack('<II', 2, 12 + 8 + len(js) + 8 + len(binb)) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(binb)) + b'BIN\x00' + bytes(binb))
