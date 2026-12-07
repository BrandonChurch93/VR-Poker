#!/usr/bin/env python3
"""weldgeo.py <baked glb (bake.py, one face, no shapes)> <out glb> [mm] [first piece point]: an experiment's tool, not a mend: in the baked head every
point of the piece (parts 1 to 5) that stands within `mm` (0.3) of another piece point is moved onto it, so that the thin triangles
between them have no area and are not drawn. The file's bytes are changed in place (positions only)."""
import sys, json, struct, numpy as np
src, out = sys.argv[1], sys.argv[2]; mm = float(sys.argv[3]) if len(sys.argv) > 3 else 0.3; first = int(sys.argv[4]) if len(sys.argv) > 4 else 0
raw = bytearray(open(src, 'rb').read()); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(bytes(raw[20:20 + jl])); b0 = 20 + jl + 8
head = [n for n in g['nodes'] if n.get('name') == 'head'][0]; pr = g['meshes'][head['mesh']]['primitives'][0]
def where(i):
    ac = g['accessors'][i]; bv = g['bufferViews'][ac['bufferView']]; assert 'byteStride' not in bv or bv['byteStride'] in (0, 12), 'the positions are not packed alone'
    return b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0), ac['count'], ac
off, n, ac = where(pr['attributes']['POSITION']); P = np.frombuffer(bytes(raw[off:off + n * 12]), '<f4').reshape(-1, 3).copy()
o2, n2, a2 = where(pr['attributes']['_PART']); dt = {5126: '<f4', 5121: 'u1', 5123: '<u2'}[a2['componentType']]; part = np.frombuffer(bytes(raw[o2:o2 + n2 * np.dtype(dt).itemsize]), dt).round().astype(int)
io, ni, ai = where(pr['indices']); di = {5125: '<u4', 5123: '<u2'}[ai['componentType']]; F = np.frombuffer(bytes(raw[io:io + ni * np.dtype(di).itemsize]), di).reshape(-1, 3).astype(int)
pc = np.nonzero((part >= 1) & (np.arange(len(part)) >= first))[0]; moved = 0; to = {}
for a_ in range(len(pc)):
    i = pc[a_]
    if i in to: continue
    d = np.linalg.norm(P[pc[a_ + 1:]] - P[i], axis=1) * 1000.0
    for j in pc[a_ + 1:][d < mm]:
        if j not in to: to[int(j)] = int(i)
for j, i in to.items(): P[j] = P[i]; moved += 1
raw[off:off + n * 12] = P.astype('<f4').tobytes(); open(out, 'wb').write(raw)
A, B, C = P[F[:, 0]], P[F[:, 1]], P[F[:, 2]]; ar = np.linalg.norm(np.cross(B - A, C - A), axis=1) * 5e5
print(json.dumps({'piecePoints': int(len(pc)), 'pointsMovedOntoANeighbour': moved, 'withinMm': mm, 'rowsWithNoAreaAfter': int((ar < 1e-9).sum()), 'out': out}))
