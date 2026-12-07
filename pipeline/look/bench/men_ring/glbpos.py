import json, struct, numpy as np
def glb(path):
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); bin_ = b[20 + n + 8:]
    return j, bin_
def acc(j, bin_, i):
    a = j['accessors'][i]; bv = j['bufferViews'][a['bufferView']]; ct = {5126: 'f4', 5123: 'u2', 5125: 'u4', 5121: 'u1', 5122: 'i2', 5120: 'i1'}[a['componentType']]
    nc = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]; o = bv.get('byteOffset', 0) + a.get('byteOffset', 0); st = bv.get('byteStride', 0)
    if st and st != np.dtype(ct).itemsize * nc:
        raw = np.frombuffer(bin_, np.uint8, st * a['count'], o).reshape(a['count'], st)[:, :np.dtype(ct).itemsize * nc].copy(); return raw.view(ct).reshape(a['count'], nc)
    return np.frombuffer(bin_, ct, a['count'] * nc, o).reshape(a['count'], nc)
def mesh_positions(path, name):
    j, bin_ = glb(path)
    for m in j['meshes']:
        if m['name'] == name or any(n.get('name') == name and n.get('mesh') == j['meshes'].index(m) for n in j['nodes']):
            p = m['primitives'][0]; return acc(j, bin_, p['attributes']['POSITION']).astype(float), acc(j, bin_, p['indices']).reshape(-1, 3), j
if __name__ == '__main__':
    import sys
    j, _ = glb(sys.argv[1]); print(j.get('extensionsUsed')); print([(m['name'], len(m['primitives'])) for m in j['meshes']]); print([(n.get('name'), n.get('mesh')) for n in j['nodes'] if 'mesh' in n])
