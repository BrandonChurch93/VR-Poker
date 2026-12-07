#!/usr/bin/env python3
"""nolips.py <head.glb> <out.glb> [up mm] [down mm] [half width mm] [back mm]: the same head file with the lips' skin left out of the draw, for B2666 (4): every
triangle whose three points are all skin (part 0) and all lie, at rest, in a box round the mouth's front: |x| under the half width (default 34 mm), y from
<down> (default 24) mm under the upper teeth's tips to <up> (default 14) mm over them, z no more than <back> (default 16) mm behind the upper teeth's front.
The shapes are untouched, so the game drives the face as it does; the upper row is then seen whole where the lip stood. A tool of the proof, never shipped."""
import sys, json, struct, numpy as np
src, dst = sys.argv[1:3]; up, down, hw, back = [float(sys.argv[i]) / 1000 if len(sys.argv) > i else d for i, d in ((3, 0.014), (4, 0.024), (5, 0.034), (6, 0.016))]
raw = open(src, 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
bl = struct.unpack_from('<I', raw, 20 + jl)[0]; binb = bytearray(raw[b0:b0 + bl])
head = [n for n in g['nodes'] if n.get('name') == 'head'][0]; mesh = g['meshes'][head['mesh']]; pr = mesh['primitives'][0]
def acc(i):
    ac = g['accessors'][i]; bv = g['bufferViews'][ac['bufferView']]; off = bv.get('byteOffset', 0) + ac.get('byteOffset', 0)
    dt = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4'}[ac['componentType']]; w = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'VEC2': 2}[ac['type']]
    return np.frombuffer(bytes(binb), dt, ac['count'] * w, off).reshape(-1, w)
part = acc(pr['attributes']['_PART']).ravel().round().astype(int); I = acc(pr['indices']).reshape(-1, 3).astype(np.uint32); P = acc(pr['attributes']['POSITION'])
u = part == 1; tip, zf = P[u, 1].min(), P[u, 2].max()
inbox = (part == 0) & (np.abs(P[:, 0]) < hw) & (P[:, 1] > tip - down) & (P[:, 1] < tip + up) & (P[:, 2] > zf - back)
out_ = inbox[I].all(1); keep = I[~out_].copy()
while len(binb) % 4: binb.append(0)
off = len(binb); binb.extend(keep.tobytes()); g['bufferViews'].append({'buffer': 0, 'byteOffset': off, 'byteLength': keep.nbytes, 'target': 34963})
g['accessors'].append({'bufferView': len(g['bufferViews']) - 1, 'componentType': 5125, 'count': int(keep.size), 'type': 'SCALAR'}); pr['indices'] = len(g['accessors']) - 1
g['buffers'][0]['byteLength'] = len(binb)
js = json.dumps(g, separators=(',', ':')).encode()
while len(js) % 4: js += b' '
while len(binb) % 4: binb.append(0)
open(dst, 'wb').write(struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(binb)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(binb), 0x004E4942) + bytes(binb))
print(f"nolips: upper tips at rest y {tip*1000:.1f} mm, the row's front z {zf*1000:.1f} mm; {int(out_.sum())} skin triangles left out ({int(inbox.sum())} points in the box), {len(keep)} triangles stay in the draw")
