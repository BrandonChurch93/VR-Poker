# paint_node.py <in glb> <out glb> <colour r,g,b> <node>...: every point of the named nodes painted one colour (COLOR_0). A tool of the proof, never shipped.
import sys, json, struct, numpy as np
raw = bytearray(open(sys.argv[1], 'rb').read()); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
c = [float(x) for x in sys.argv[3].split(',')]
for name in sys.argv[4:]:
    nd = [n for n in g['nodes'] if n.get('name') == name][0]
    ac = g['accessors'][g['meshes'][nd['mesh']]['primitives'][0]['attributes']['COLOR_0']]; bv = g['bufferViews'][ac['bufferView']]
    off = b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0); kind = {5126: '<f4', 5123: '<u2', 5121: '<u1'}[ac['componentType']]
    n = {'VEC3': 3, 'VEC4': 4}[ac['type']]; col = np.frombuffer(raw, kind, ac['count'] * n, off).reshape(-1, n).copy()
    full = {'<u2': 65535, '<u1': 255, '<f4': 1.0}[kind]
    for k in range(3): col[:, k] = c[k] * full
    raw[off:off + col.nbytes] = col.tobytes(); print(name, ac['count'], 'points painted')
open(sys.argv[2], 'wb').write(raw)
