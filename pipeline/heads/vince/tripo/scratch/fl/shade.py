"""scratch: shade.py <in.glb> <out.glb> <f1> <f2> [<keepLowerMiddleWithin>]: COLOR_0 of the skin behind the lips' line times a factor by ring from the line (ring 0 kept)."""
import sys, json, struct, numpy as np
src, dst, f1, f2 = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]); keep = float(sys.argv[5]) if len(sys.argv) > 5 else 0.012; f0 = float(sys.argv[6]) if len(sys.argv) > 6 else 1.0
raw = bytearray(open(src, 'rb').read()); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
head = [n for n in g['nodes'] if n.get('name') == 'head'][0]; mesh = g['meshes'][head['mesh']]; pr = mesh['primitives'][0]; ex = {**head.get('extras', {}), **mesh.get('extras', {})}
DT = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4'}; W = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'VEC2': 2}
def where(i):
    ac = g['accessors'][i]; bv = g['bufferViews'][ac['bufferView']]; return b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0), ac
def dense(i):
    o, ac = where(i); return np.frombuffer(bytes(raw), DT[ac['componentType']], ac['count'] * W[ac['type']], o).reshape(-1, W[ac['type']])
P = dense(pr['attributes']['POSITION']).astype(float); part = dense(pr['attributes']['_PART']).ravel().round().astype(int); tris = dense(pr['indices']).reshape(-1, 3).astype(int); n = len(P)
names = list(mesh['extras']['targetNames']); ac = g['accessors'][pr['targets'][names.index('jawOpen')]['POSITION']]; sp = ac['sparse']
bi = g['bufferViews'][sp['indices']['bufferView']]; bv = g['bufferViews'][sp['values']['bufferView']]
ix = np.frombuffer(bytes(raw), DT[sp['indices']['componentType']], sp['count'], b0 + bi.get('byteOffset', 0) + sp['indices'].get('byteOffset', 0)).astype(int)
J = np.zeros((n, 3)); J[ix] = np.frombuffer(bytes(raw), '<f4', sp['count'] * 3, b0 + bv.get('byteOffset', 0) + sp['values'].get('byteOffset', 0)).reshape(-1, 3)
sb = np.zeros(n, bool); sb[np.array(ex['skinBehindTheLips'], int)] = True; sb &= part == 0
key = {}; grp = np.arange(n)
for i in np.nonzero(part == 0)[0]:
    grp[i] = key.setdefault(tuple(np.round(P[i] * 1e6).astype(np.int64)), i)
sbg = np.zeros(n, bool); np.logical_or.at(sbg, grp, sb); T = grp[tris[(part[tris] == 0).all(1)]]
mixed = T[sbg[T].any(1) & ~sbg[T].all(1)]; ring = np.full(n, 99); r0 = np.zeros(n, bool); r0[mixed.ravel()] = True; r0 &= sbg; ring[r0] = 0
allb = T[sbg[T].all(1)]
for k in range(1, 40):
    m = (ring[allb] == k - 1).any(1); new = np.zeros(n, bool); new[allb[m].ravel()] = True; new &= ring == 99
    if not new.any(): break
    ring[new] = k
ring = ring[grp]; lower = J[:, 1] < -0.004; mid = lower & (np.abs(P[:, 0]) < keep)
f = np.ones(n); f[sb & (ring == 0)] = f0; f[sb & (ring == 1)] = f1; f[sb & (ring >= 2)] = f2; f[sb & mid] = 1.0
o, ac = where(pr['attributes']['COLOR_0']); assert ac['componentType'] == 5121 and ac['type'] == 'VEC4'
C = np.frombuffer(bytes(raw), 'u1', n * 4, o).reshape(-1, 4).copy(); C[:, :3] = np.round(C[:, :3] * f[:, None]).astype(np.uint8); raw[o:o + n * 4] = C.tobytes(); open(dst, 'wb').write(bytes(raw))
print(json.dumps({'behind': int(sb.sum()), 'ring0': int((sb & (ring == 0)).sum()), 'ring1': int((sb & (ring == 1)).sum()), 'ring2up': int((sb & (ring >= 2) & (ring < 99)).sum()), 'notReached': int((sb & (ring == 99)).sum()), 'lowerMiddleKept': int((sb & mid).sum()), 'shaded': int((f < 1).sum()), 'bytes': len(raw)}))
