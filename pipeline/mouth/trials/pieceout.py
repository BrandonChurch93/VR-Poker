#!/usr/bin/env python3
"""pieceout.py <baked glb (bake.py --probe, one face)> <out glb> <first piece row>: a control's tool: every triangle of the head from
<first piece row> on (the mouth's piece) is given three times its first point, so it has no area and is not drawn; the shell
(mouth_probe) is left as it is. The file's bytes are changed in place (the head's index only)."""
import sys, json, struct, numpy as np
src, out, first = sys.argv[1], sys.argv[2], int(sys.argv[3])
raw = bytearray(open(src, 'rb').read()); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(bytes(raw[20:20 + jl])); b0 = 20 + jl + 8
head = [n for n in g['nodes'] if n.get('name') == 'head'][0]; pr = g['meshes'][head['mesh']]['primitives'][0]
ac = g['accessors'][pr['indices']]; bv = g['bufferViews'][ac['bufferView']]; off = b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0)
di = {5125: '<u4', 5123: '<u2'}[ac['componentType']]; sz = np.dtype(di).itemsize; F = np.frombuffer(bytes(raw[off:off + ac['count'] * sz]), di).reshape(-1, 3).copy()
n = len(F) - first; F[first:, 1] = F[first:, 0]; F[first:, 2] = F[first:, 0]
raw[off:off + ac['count'] * sz] = F.astype(di).tobytes(); open(out, 'wb').write(raw)
print(json.dumps({'rowsOfTheHead': int(len(F)), 'rowsOfThePieceGivenNoArea': int(n), 'points': int(g['accessors'][pr['attributes']['POSITION']]['count']), 'out': out}))
