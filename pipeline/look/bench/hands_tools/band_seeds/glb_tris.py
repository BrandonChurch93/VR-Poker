# glb_tris.py FILE: no picture opened. The triangles of each mesh in a .glb, read from the file's own bytes (JSON + BIN chunks).
import json, struct, sys, numpy as np
def read(path):
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + n]); o = 20 + n; m = struct.unpack('<I', b[o:o + 4])[0]; B = b[o + 8:o + 8 + m]
    CT = {5121: ('B', 1), 5123: ('H', 2), 5125: ('I', 4), 5126: ('f', 4)}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
    def acc(i):
        a = J['accessors'][i]; bv = J['bufferViews'][a['bufferView']]; t, sz = CT[a['componentType']]; nc = NC[a['type']]; st = bv.get('byteStride', sz * nc); off = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
        if st == sz * nc: return np.frombuffer(B, dtype='<' + t, count=a['count'] * nc, offset=off).reshape(a['count'], nc)
        return np.array([np.frombuffer(B, dtype='<' + t, count=nc, offset=off + k * st) for k in range(a['count'])])
    out = {}
    for nd in J['nodes']:
        if 'mesh' not in nd: continue
        for p in J['meshes'][nd['mesh']]['primitives']:
            out.setdefault(nd.get('name'), []).append(dict(idx=acc(p['indices']).reshape(-1, 3), uv=acc(p['attributes']['TEXCOORD_0']), n=J['accessors'][p['attributes']['POSITION']]['count'], ext=list(p.get('extensions', {}))))
    return out, J.get('extensionsUsed', [])
if __name__ == '__main__':
    out, ext = read(sys.argv[1]); print('extensions used:', ext)
    for k, v in out.items():
        for p in v: print(k, 'corners', p['n'], 'triangles', len(p['idx']), 'uv', p['uv'].shape, p['ext'])
