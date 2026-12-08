import sys, json, struct, numpy as np
src, dst, parts = sys.argv[1], sys.argv[2], [int(x) for x in sys.argv[3].split(',')]
raw = bytearray(open(src,'rb').read())
jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20+jl]); b0 = 20+jl+8
head = [n for n in g['nodes'] if n.get('name')=='head'][0]
pr = g['meshes'][head['mesh']]['primitives'][0]; A = pr['attributes']
def view(i):
    a = g['accessors'][i]; bv = g['bufferViews'][a['bufferView']]
    off = b0 + bv.get('byteOffset',0) + a.get('byteOffset',0)
    ct = {5126:('<f4',4),5123:('<u2',2),5121:('<u1',1),5125:('<u4',4)}[a['componentType']]
    n = {'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
    stride = bv.get('byteStride', ct[1]*n)
    return a, off, ct, n, stride
a, off, ct, n, st = view(A['_PART']); assert st == ct[1]*n
part = np.frombuffer(raw, ct[0], a['count']*n, off).reshape(-1, n)[:,0].astype(int)
a, off, ct, n, st = view(A['COLOR_0']); assert st == ct[1]*n, (st, ct, n)
col = np.frombuffer(raw, ct[0], a['count']*n, off).reshape(-1, n).copy()
full = 65535 if ct[0]=='<u2' else (255 if ct[0]=='<u1' else 1.0)
rows = np.isin(part, parts); col[rows, 0] = 0; col[rows, 1] = full; col[rows, 2] = 0
raw[off:off+col.nbytes] = col.tobytes(); open(dst,'wb').write(raw); print('green rows', int(rows.sum()), 'of', len(part))
