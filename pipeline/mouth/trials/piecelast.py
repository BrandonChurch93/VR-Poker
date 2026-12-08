#!/usr/bin/env python3
"""piecelast.py <head.glb> <out.glb>: B3776, the head's one draw with its triangles in another order and nothing else changed: every triangle with no
corner in the mouth's inside (_PART 1 to 5) first, in the order they had, then every triangle with a corner in it (the piece's and its joins), in the
order they had. Unlike pieceafter.py, a head's builder's own parts (6, 7) stay with the skin. Prints the two counts, which far_why.mjs --split takes.
A tool of the proof, never shipped."""
import sys, json, struct, numpy as np
src, dst = sys.argv[1:3]
raw = open(src, 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
bl = struct.unpack_from('<I', raw, 20 + jl)[0]; binb = bytearray(raw[b0:b0 + bl])
head = [n for n in g['nodes'] if n.get('name') == 'head'][0]; pr = g['meshes'][head['mesh']]['primitives'][0]
def view(i):
    ac = g['accessors'][i]; bv = g['bufferViews'][ac['bufferView']]; off = bv.get('byteOffset', 0) + ac.get('byteOffset', 0)
    dt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}[ac['componentType']]; n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[ac['type']]
    assert not bv.get('byteStride') or bv['byteStride'] == np.dtype(dt).itemsize * n
    return off, dt, ac['count'] * n, n
o, dt, cnt, _ = view(pr['indices']); idx = np.frombuffer(binb, dt, cnt, o).reshape(-1, 3).copy()
po, pdt, pc, pn = view(pr['attributes']['_PART']); part = np.frombuffer(binb, pdt, pc, po).reshape(-1, pn)[:, 0]
skin = ~((part[idx] >= 1) & (part[idx] <= 5)).any(1); w = np.nonzero(~skin)[0]
print(json.dumps({'triangles': len(idx), 'noCornerInTheInside': int(skin.sum()), 'withACornerInTheInside': int((~skin).sum()), 'othersStoodAtTriangles': [int(w.min()), int(w.max())], 'skinTrianglesThatStoodAfterTheFirstOther': int(skin[w.min():].sum()), 'skinTrianglesThatStoodBeforeTheLastOther': int(skin[:w.max()].sum())}))
new = np.concatenate([idx[skin], idx[~skin]]).astype(dt); binb[o:o + new.nbytes] = new.tobytes()
open(dst, 'wb').write(raw[:b0] + bytes(binb) + raw[b0 + bl:])
