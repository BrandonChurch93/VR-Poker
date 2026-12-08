#!/usr/bin/env python3
"""join_variants.py <head.glb> <out.glb> <mode>: B3744, the first mouth's dots' recipe (fardots2.sh: no_piece.py then maskhead.py) for a head whose
teeth are meshes of their own (teeth_upper, teeth_lower), as the join's is. A tool of the print, never shipped. Modes:
  teethflat  the two teeth meshes take an unlit flat material (upper 255,0,0; lower 0,255,0), COLOR_0 and TEXCOORD_0 dropped (run AFTER maskhead.py);
  nopiece    every triangle of the head's draw with a corner in parts 1 to 5 made to nothing in place (as no_piece.py does), and every triangle of the
             two teeth meshes made to nothing in place (all three corners the mesh's point 0); the nodes and their draws stay;
  nopart:K   the head's triangles with a corner in part K alone made to nothing; noteeth: the two teeth meshes' triangles alone made to nothing;
  nonodes    the two teeth nodes taken out of the file's node lists (scene and children), nothing else: for the count of draws only."""
import sys, json, struct, numpy as np
src, dst, mode = sys.argv[1:4]
raw = open(src, 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
bl = struct.unpack_from('<I', raw, 20 + jl)[0]; binb = bytearray(raw[b0:b0 + bl])
def span(i):
    ac = g['accessors'][i]; bv = g['bufferViews'][ac['bufferView']]; off = bv.get('byteOffset', 0) + ac.get('byteOffset', 0)
    dt = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4'}[ac['componentType']]; w = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'VEC2': 2}[ac['type']]
    return off, dt, ac['count'] * w, w
def acc(i):
    off, dt, c, w = span(i); return np.frombuffer(bytes(binb), dt, c, off).reshape(-1, w)
def put(i, arr):
    off, dt, c, w = span(i); binb[off:off + c * np.dtype(dt).itemsize] = arr.astype(dt).tobytes()
names = {n.get('name'): k for k, n in enumerate(g['nodes'])}; note = {'mode': mode}
teeth = [k for nm, k in names.items() if nm in ('teeth_upper', 'teeth_lower')]; note['teethNodes'] = [g['nodes'][k]['name'] for k in teeth]
if mode == 'teethflat':
    used = g.setdefault('extensionsUsed', [])
    if 'KHR_materials_unlit' not in used: used.append('KHR_materials_unlit')
    for k in teeth:
        nm = g['nodes'][k]['name']; col = [1, 0, 0, 1] if nm == 'teeth_upper' else [0, 1, 0, 1]
        g['materials'].append({'name': 'mask_' + nm, 'doubleSided': False, 'pbrMetallicRoughness': {'baseColorFactor': col, 'metallicFactor': 0, 'roughnessFactor': 1}, 'extensions': {'KHR_materials_unlit': {}}})
        for pr in g['meshes'][g['nodes'][k]['mesh']]['primitives']:
            pr['material'] = len(g['materials']) - 1; pr['attributes'].pop('COLOR_0', None); pr['attributes'].pop('TEXCOORD_0', None)
elif mode == 'nopiece':
    head = g['nodes'][names['head']]; pr = g['meshes'][head['mesh']]['primitives'][0]
    part = acc(pr['attributes']['_PART']).ravel().round().astype(int); I = acc(pr['indices']).reshape(-1, 3).copy()
    gone = np.isin(part[I], (1, 2, 3, 4, 5)).any(1); I[gone] = I[gone][:, :1]; put(pr['indices'], I.ravel()); note['headTrianglesMadeToNothing'] = int(gone.sum()); note['headTriangles'] = int(len(I))
    for k in teeth:
        for pr in g['meshes'][g['nodes'][k]['mesh']]['primitives']:
            I = acc(pr['indices']).copy(); note[g['nodes'][k]['name'] + 'TrianglesMadeToNothing'] = int(len(I) // 3); I[:] = 0; put(pr['indices'], I.ravel())
elif mode.startswith('nopart:') or mode == 'noteeth':
    # B3744, the cause of a dot: one thing made to nothing at a time. nopart:K = the head's triangles with a corner in part K alone; noteeth = the two teeth meshes alone.
    if mode == 'noteeth':
        for k in teeth:
            for pr in g['meshes'][g['nodes'][k]['mesh']]['primitives']:
                I = acc(pr['indices']).copy(); I[:] = 0; put(pr['indices'], I.ravel())
    else:
        K = int(mode.split(':')[1]); head = g['nodes'][names['head']]; pr = g['meshes'][head['mesh']]['primitives'][0]
        part = acc(pr['attributes']['_PART']).ravel().round().astype(int); I = acc(pr['indices']).reshape(-1, 3).copy()
        gone = (part[I] == K).any(1); I[gone] = I[gone][:, :1]; put(pr['indices'], I.ravel()); note['headTrianglesMadeToNothing'] = int(gone.sum())
elif mode == 'nonodes':
    for sc in g.get('scenes', []): sc['nodes'] = [k for k in sc['nodes'] if k not in teeth]
    for n in g['nodes']:
        if 'children' in n: n['children'] = [k for k in n['children'] if k not in teeth]
else: sys.exit('mode?')
js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
while len(binb) % 4: binb.append(0)
open(dst, 'wb').write(b'glTF' + struct.pack('<II', 2, 12 + 8 + len(js) + 8 + len(binb)) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(binb)) + b'BIN\x00' + bytes(binb))
note['out'] = dst; print(json.dumps(note))
