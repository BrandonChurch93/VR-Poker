#!/usr/bin/env python3
"""holdtarget.py <in.glb> <out.glb> <target name> [weight]: a /tmp copy of a head file with one named target held at a weight in every frame: the target's move
times the weight is added to the head's rest points (POSITION), the target itself is left as it is (the game does not drive it yet, so it stays at 0 on top), every
other byte of the file is kept. Normals are not made again (a 3 mm move of a lip: the light on the moved points is that of the rest shape). A tool of the proof:
the file is never shipped. B2952 (2): sal_laughUpperLip, which nothing on merge 31 drives, seen before it is wired."""
import sys, json, struct
import numpy as np
sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/mouth'); import glbio
src, out, tname = sys.argv[1:4]; w = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
b = bytearray(open(src, 'rb').read()); g, bin_ = glbio.load(src)
jl = struct.unpack('<I', b[12:16])[0]; bo = 20 + jl + 8  # the bin chunk's first byte in the file
done = 0
for m in g['meshes']:
    names = m.get('extras', {}).get('targetNames', [])
    if tname not in names: continue
    for p in m['primitives']:
        ai = p['attributes']['POSITION']; a = g['accessors'][ai]
        assert a['componentType'] == 5126 and 'sparse' not in a and 'bufferView' in a, 'POSITION is not plain float32'
        bv = g['bufferViews'][a['bufferView']]; assert not bv.get('byteStride') or bv['byteStride'] == 12
        P = glbio.acc(g, bin_, ai).astype(np.float32); D = glbio.acc(g, bin_, p['targets'][names.index(tname)]['POSITION']).astype(np.float32)
        Q = (P + np.float32(w) * D).astype('<f4'); o = bo + bv.get('byteOffset', 0) + a.get('byteOffset', 0)
        b[o:o + Q.nbytes] = Q.tobytes(); done += 1
        print(f"{tname} at {w}: {int((np.linalg.norm(D, axis=1) > 1e-5).sum())} of {len(P)} points moved, farthest {np.linalg.norm(D, axis=1).max() * w * 1000:.3f} mm; min/max in the json left as they were")
assert done, 'no mesh carries ' + tname
open(out, 'wb').write(bytes(b)); print(out, len(b), 'B (the same length as the file read:', len(b) == len(open(src, 'rb').read()), ')')
