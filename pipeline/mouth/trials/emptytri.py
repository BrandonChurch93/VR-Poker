#!/usr/bin/env python3
"""emptytri.py <in.glb> <out.glb> <triangle index>: B3532 (1), a copy of a head with ONE triangle of its first primitive that has _PART made empty
(its three indices set to its own first point, so it covers no px); no other byte is changed and the file's length is the same. For one draw
beside the unchanged file; never a mend."""
import sys, json, struct, numpy as np
src, dst, T = sys.argv[1], sys.argv[2], int(sys.argv[3])
raw = bytearray(open(src, 'rb').read()); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(bytes(raw[20:20 + jl])); b0 = 20 + jl + 8
for m in g['meshes']:
    for p in m['primitives']:
        if '_PART' not in p['attributes']: continue
        ac = g['accessors'][p['indices']]; assert 'sparse' not in ac; bv = g['bufferViews'][ac['bufferView']]
        fmt, sz = {5123: ('<H', 2), 5125: ('<I', 4), 5121: ('B', 1)}[ac['componentType']]; off = b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0) + 3 * T * sz
        tri = [struct.unpack_from(fmt, raw, off + k * sz)[0] for k in range(3)]
        for k in (1, 2): struct.pack_into(fmt, raw, off + k * sz, tri[0])
        open(dst, 'wb').write(raw); print(f"{dst}: triangle {T} was points {tri}, now {[tri[0]] * 3}; {ac['count'] // 3} triangles in the primitive; {len(raw)} B"); sys.exit(0)
