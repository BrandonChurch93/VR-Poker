#!/usr/bin/env python3
"""shellgrow.py <baked glb (bake.py --probe)> <out glb> <factor>: an experiment's tool, not a measure for a bar: the shell's points
(mouth_probe) are moved away from the shell's own middle by <factor> (1.05 is 5 percent further), the head is left as it is.
If the green px of a still go when the shell stands further behind the hollow's wall, they were the shell lying on the wall
and not a gap in the wall."""
import sys, json, struct, numpy as np
src, out, k = sys.argv[1], sys.argv[2], float(sys.argv[3])
raw = bytearray(open(src, 'rb').read()); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(bytes(raw[20:20 + jl])); b0 = 20 + jl + 8
m = [x for x in g['meshes'] if x.get('name') == 'mouth_probe'][0]; ac = g['accessors'][m['primitives'][0]['attributes']['POSITION']]; bv = g['bufferViews'][ac['bufferView']]
assert bv.get('byteStride', 12) in (0, 12); off = b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0); n = ac['count']
P = np.frombuffer(bytes(raw[off:off + n * 12]), '<f4').reshape(-1, 3).astype(float); c = P.mean(0); Q = c + (P - c) * k
raw[off:off + n * 12] = Q.astype('<f4').tobytes(); open(out, 'wb').write(raw)
d = np.linalg.norm(Q - P, axis=1) * 1000
print(json.dumps({'shellPoints': int(n), 'factor': k, 'movedMm': {'least': round(float(d.min()), 2), 'median': round(float(np.median(d)), 2), 'most': round(float(d.max()), 2)}, 'out': out}))
