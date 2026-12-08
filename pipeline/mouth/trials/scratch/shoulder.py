# teethlight.py in.glb out.glb factor : the teeth's point colours (parts 1, 2) times one number, nothing else touched
import sys, json, struct, numpy as np
src, out, f = sys.argv[1], sys.argv[2], float(sys.argv[3])
b = bytearray(open(src, 'rb').read())
jl = struct.unpack_from('<I', b, 12)[0]; g = json.loads(bytes(b[20:20 + jl])); bin0 = 20 + jl + 8
node = next(n for n in g['nodes'] if n.get('name') == 'head'); prim = g['meshes'][node['mesh']]['primitives'][0]
def view(ai):
    a = g['accessors'][ai]; bv = g['bufferViews'][a['bufferView']]
    assert a['componentType'] == 5126
    n = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[a['type']]; stride = bv.get('byteStride', 4 * n)
    off = bin0 + bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    return off, a['count'], n, stride
po, pc, pn, ps = view(prim['attributes']['_PART']); co, cc, cn, cs = view(prim['attributes']['COLOR_0'])
part = np.array([struct.unpack_from('<f', b, po + i * ps)[0] for i in range(pc)]).round().astype(int)
k = 0
for i in np.nonzero((part == 1) | (part == 2))[0]:
    v = 1.0 - (1.0 - np.clip(np.array(struct.unpack_from("<3f", b, co + int(i) * cs)), 0, 1)) ** f
    assert v.max() <= 1.0 + 1e-6
    struct.pack_into('<3f', b, co + int(i) * cs, *[float(x) for x in v]); k += 1
open(out, 'wb').write(b); print(out, 'tooth points', k, 'factor', f)
