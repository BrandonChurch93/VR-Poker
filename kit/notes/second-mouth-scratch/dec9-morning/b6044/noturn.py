#!/usr/bin/env python3
"""SCRATCH noturn.py <mask.glb> <out.glb> (B6059 (4), the settling draw): oneflat.py's file (the far-dots file's flat head, every point of the mouth's piece given ONE flat
colour, 255,0,255) with ONE more thing, named: the turned copy of the skin, the head's second draw that maskhead.py lays (unlit cyan), draws NOTHING: every number of its
index list is set to 0, so each of its triangles has no area. Bytes are rewritten in place; nothing else of the file changes: the head's first draw keeps its points, its
index, its winding and its material, which says doubleSided false as his own file's does. A tool of a read, mine, on scratch; never shipped. Prints what it did."""
import sys, json, struct, numpy as np
src, dst = sys.argv[1:3]; raw = bytearray(open(src, 'rb').read()); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(bytes(raw[20:20 + jl])); b0 = 20 + jl + 8
head = [n for n in g['nodes'] if n.get('name') == 'head'][0]; prs = g['meshes'][head['mesh']]['primitives']; assert len(prs) == 2, 'the flat head has not two draws'; pr = prs[0]
def where(i):
    ac = g['accessors'][i]; bv = g['bufferViews'][ac['bufferView']]; assert not bv.get('byteStride'), 'a stride is not read here'
    return ac, b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0)
ap, op = where(pr['attributes']['_PART']); dt = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4'}[ap['componentType']]
part = np.frombuffer(bytes(raw), dt, ap['count'], op).round().astype(int)
ac, oc = where(pr['attributes']['COLOR_0']); assert ac['componentType'] == 5121 and ac['type'] == 'VEC4' and ac['count'] == len(part), 'COLOR_0 is not the flat head\'s list'
col = np.frombuffer(bytes(raw), 'u1', ac['count'] * 4, oc).reshape(-1, 4).copy(); n = int((part != 0).sum()); col[part != 0] = [255, 0, 255, 255]
raw[oc:oc + col.size] = col.tobytes()
m0, m1 = g['materials'][prs[0]['material']], g['materials'][prs[1]['material']]
a2, o2 = where(prs[1]['indices']); assert a2['componentType'] == 5125 and prs[1]['indices'] != prs[0]['indices'], 'the second draw\'s index is not its own'
bv2 = g['accessors'][prs[1]['indices']]['bufferView']; assert sum(1 for a in g['accessors'] if a.get('bufferView') == bv2) == 1, 'the second draw\'s index bytes are shared'
raw[o2:o2 + a2['count'] * 4] = bytes(a2['count'] * 4); open(dst, 'wb').write(raw)
print(json.dumps({'painted': n, 'of': int(len(part)), 'colour': [255, 0, 255], 'turnedCopyTrianglesEmptied': a2['count'] // 3, 'firstDraw': {'material': m0.get('name'), 'doubleSided': m0.get('doubleSided', False)}, 'secondDraw': {'material': m1.get('name'), 'doubleSided': m1.get('doubleSided', False)}}))
