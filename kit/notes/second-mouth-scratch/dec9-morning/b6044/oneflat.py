#!/usr/bin/env python3
"""SCRATCH oneflat.py <mask.glb> <out.glb> (B6044 (4)): the far-dots file's flat head (maskhead.py's, then teethflat) with every point of the mouth's piece (_PART not 0)
given ONE flat colour, 255,0,255, in the first draw's COLOR_0; the skin's grey, the turned skin's cyan and the teeth nodes are left as they are. Bytes of that one
colour list are rewritten in place; nothing else of the file changes. A tool of a read, mine, on scratch; never shipped. Prints how many points it painted."""
import sys, json, struct, numpy as np
src, dst = sys.argv[1:3]; raw = bytearray(open(src, 'rb').read()); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(bytes(raw[20:20 + jl])); b0 = 20 + jl + 8
head = [n for n in g['nodes'] if n.get('name') == 'head'][0]; pr = g['meshes'][head['mesh']]['primitives'][0]
def where(i):
    ac = g['accessors'][i]; bv = g['bufferViews'][ac['bufferView']]; assert not bv.get('byteStride'), 'a stride is not read here'
    return ac, b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0)
ap, op = where(pr['attributes']['_PART']); dt = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4'}[ap['componentType']]
part = np.frombuffer(bytes(raw), dt, ap['count'], op).round().astype(int)
ac, oc = where(pr['attributes']['COLOR_0']); assert ac['componentType'] == 5121 and ac['type'] == 'VEC4' and ac['count'] == len(part), 'COLOR_0 is not the flat head\'s list'
col = np.frombuffer(bytes(raw), 'u1', ac['count'] * 4, oc).reshape(-1, 4).copy(); n = int((part != 0).sum()); col[part != 0] = [255, 0, 255, 255]
raw[oc:oc + col.size] = col.tobytes(); open(dst, 'wb').write(raw); print(json.dumps({'painted': n, 'of': int(len(part)), 'colour': [255, 0, 255]}))
