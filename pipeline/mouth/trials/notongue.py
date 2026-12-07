#!/usr/bin/env python3
"""notongue.py <head.glb> <out.glb>: the same head file with every triangle left out whose three points are all of part 3
(the tongue). For the lower teeth's row of B2296 (3): the lower middle teeth's height with no tongue before them. A tool of
the proof, never shipped. Prints the triangles left out and those with one or two points of the tongue that stay."""
import sys, json, struct, numpy as np
src, dst = sys.argv[1:3]
raw = open(src, 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
bl = struct.unpack_from('<I', raw, 20 + jl)[0]; binb = bytearray(raw[b0:b0 + bl])
head = [n for n in g['nodes'] if n.get('name') == 'head'][0]; mesh = g['meshes'][head['mesh']]; pr = mesh['primitives'][0]
def acc(i):
    ac = g['accessors'][i]; bv = g['bufferViews'][ac['bufferView']]; off = bv.get('byteOffset', 0) + ac.get('byteOffset', 0)
    dt = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4'}[ac['componentType']]; w = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'VEC2': 2}[ac['type']]
    return np.frombuffer(bytes(binb), dt, ac['count'] * w, off).reshape(-1, w)
part = acc(pr['attributes']['_PART']).ravel().round().astype(int); I = acc(pr['indices']).reshape(-1, 3).astype(np.uint32)
t3 = (part[I] == 3); allt = t3.all(1); some = t3.any(1) & ~allt; keep = I[~allt].copy()
while len(binb) % 4: binb.append(0)
off = len(binb); binb.extend(keep.tobytes()); g['bufferViews'].append({'buffer': 0, 'byteOffset': off, 'byteLength': keep.nbytes, 'target': 34963})
g['accessors'].append({'bufferView': len(g['bufferViews']) - 1, 'componentType': 5125, 'count': int(keep.size), 'type': 'SCALAR'}); pr['indices'] = len(g['accessors']) - 1
g['buffers'][0]['byteLength'] = len(binb)
js = json.dumps(g, separators=(',', ':')).encode()
while len(js) % 4: js += b' '
while len(binb) % 4: binb.append(0)
out = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(binb)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(binb), 0x004E4942) + bytes(binb)
open(dst, 'wb').write(out)
print(f"notongue: {int(allt.sum())} triangles of the tongue left out, {int(some.sum())} with one or two of its points stay, {len(keep)} triangles in the draw")
