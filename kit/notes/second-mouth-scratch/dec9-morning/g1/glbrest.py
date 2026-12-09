# SCRATCH glbrest.py: rest places of the head's points in a fitted glb (the primitive that carries _PART), by accessor; returns (P, part)
import json, struct, numpy as np
def rest(path):
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; G = json.loads(b[20:20 + n]); bin0 = 20 + n + 8
    CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
    def acc(i):
        a = G['accessors'][i]; bv = G['bufferViews'][a['bufferView']]; off = bin0 + bv.get('byteOffset', 0) + a.get('byteOffset', 0); nc = NC[a['type']]; ty = CT[a['componentType']]
        st = bv.get('byteStride'); 
        if st and st != nc * np.dtype(ty).itemsize:
            raw = np.frombuffer(b, np.uint8, a['count'] * st, off).reshape(a['count'], st)[:, :nc * np.dtype(ty).itemsize].copy(); return raw.view(ty).reshape(a['count'], nc)
        return np.frombuffer(b, ty, a['count'] * nc, off).reshape(a['count'], nc)
    out = []
    for mi, m in enumerate(G['meshes']):
        for p in m['primitives']:
            if '_PART' in p['attributes']: out.append((m.get('name'), acc(p['attributes']['POSITION']).astype(float), acc(p['attributes']['_PART']).ravel().round().astype(int)))
    return out
if __name__ == '__main__':
    import sys
    for nm, P, part in rest(sys.argv[1]): print(nm, P.shape, int((part != 0).sum()), P.min(0).round(3), P.max(0).round(3))
