#!/usr/bin/env python3
"""zeropart.py <head.glb> <out.glb> <part> [nx,ny,nz]: a probe, never shipped: the stored colour of every point of one _PART is set to 0, to read in a still how much light the
game lays on that part with no colour under it (film's tongue top reads lum over 40 where its stored colour is 0.06 and under). With a fourth word every
normal of the part is set to that direction (the head's frame), to read how that light moves with the normal."""
import sys, json, struct, numpy as np
src, dst, part_no = sys.argv[1], sys.argv[2], int(sys.argv[3]); NRM = np.array(sys.argv[4].split(','), float) if len(sys.argv) > 4 else None
raw = bytearray(open(src, 'rb').read()); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(bytes(raw[20:20 + jl])); b0 = 20 + jl + 8
head = [n for n in g['nodes'] if n.get('name') == 'head'][0]; pr = g['meshes'][head['mesh']]['primitives'][0]
def where(i):
    ac = g['accessors'][i]; bv = g['bufferViews'][ac['bufferView']]; off = b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0)
    dt = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4'}[ac['componentType']]; w = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'VEC2': 2}[ac['type']]
    assert bv.get('byteStride') in (None, np.dtype(dt).itemsize * w); return off, dt, ac['count'], w
o, dt, n, w = where(pr['attributes']['_PART']); part = np.frombuffer(bytes(raw), dt, n * w, o).reshape(-1, w).ravel().round().astype(int)
o, dt, n, w = where(pr['attributes']['COLOR_0']); C = np.frombuffer(bytes(raw), dt, n * w, o).reshape(-1, w).copy(); C[part == part_no, :3] = 0
raw[o:o + C.nbytes] = C.tobytes()
if NRM is not None:
    o, dt, n, w = where(pr['attributes']['NORMAL']); N = np.frombuffer(bytes(raw), dt, n * w, o).reshape(-1, w).copy(); N[part == part_no] = NRM / np.linalg.norm(NRM); raw[o:o + N.nbytes] = N.astype(dt).tobytes()
open(dst, 'wb').write(raw); print(f"{dst}: {int((part == part_no).sum())} points of part {part_no} set to colour 0")
