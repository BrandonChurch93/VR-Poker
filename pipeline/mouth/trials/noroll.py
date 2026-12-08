#!/usr/bin/env python3
"""noroll.py <fitted.glb> <out.glb>: a print's aid for B3411 (2)(b), not a fit: a /tmp copy of a fitted head in which the piece's points (_PART 1 to 5) carry no
move in mouthRollUpper and mouthRollLower (their rows of those two targets set to 0), so that the lips' reader (holds.tool.ts) finds the skin alone."""
import sys, json, struct, numpy as np
raw = bytearray(open(sys.argv[1], 'rb').read()); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(bytes(raw[20:20 + jl])); b0 = 20 + jl + 8; n = 0
for m in g['meshes']:
    tn = (m.get('extras') or {}).get('targetNames', [])
    for p in m['primitives']:
        if '_PART' not in p['attributes'] or 'targets' not in p: continue
        ac = g['accessors'][p['attributes']['_PART']]; bv = g['bufferViews'][ac['bufferView']]; dt = {5126: '<f4', 5121: 'u1', 5123: '<u2'}[ac['componentType']]
        part = np.frombuffer(bytes(raw), dt, ac['count'], b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0)).round().astype(int); sel = np.nonzero((part > 0) & (part < 6))[0]
        for name in ('mouthRollUpper', 'mouthRollLower'):
            a = g['accessors'][p['targets'][tn.index(name)]['POSITION']]; assert a['componentType'] == 5126
            isp = np.zeros(len(part), bool); isp[sel] = True
            if 'bufferView' in a:
                v = g['bufferViews'][a['bufferView']]; st = v.get('byteStride', 12); off = b0 + v.get('byteOffset', 0) + a.get('byteOffset', 0)
                for i in sel:
                    if any(struct.unpack_from('<3f', raw, off + i * st)): n += 1
                    struct.pack_into('<3f', raw, off + i * st, 0.0, 0.0, 0.0)
            if 'sparse' in a:  # a target that names only the points it moves
                sp = a['sparse']; vi = g['bufferViews'][sp['indices']['bufferView']]; dti = {5121: 'u1', 5123: '<u2', 5125: '<u4'}[sp['indices']['componentType']]
                ix = np.frombuffer(bytes(raw), dti, sp['count'], b0 + vi.get('byteOffset', 0) + sp['indices'].get('byteOffset', 0))
                vv = g['bufferViews'][sp['values']['bufferView']]; off = b0 + vv.get('byteOffset', 0) + sp['values'].get('byteOffset', 0)
                for k in np.nonzero(isp[ix])[0]:
                    if any(struct.unpack_from('<3f', raw, off + int(k) * 12)): n += 1
                    struct.pack_into('<3f', raw, off + int(k) * 12, 0.0, 0.0, 0.0)
open(sys.argv[2], 'wb').write(raw); print(f"NOROLL {sys.argv[2]}: {n} rows of the piece's points set to 0 in the two roll shapes")
