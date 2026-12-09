#!/usr/bin/env python3
"""eye_hybrid.py <pair folder to change> <pair folder to take from> <out folder> <what,what,...>: scratch for the lead's B4261 (2). Writes a copy of the first pair in which the named
things of the eyes are the second pair's: turn (the two eyeball nodes' rotation), balls (the two eyeball meshes' POSITION and NORMAL, same counts), picture (his_eyes). Nothing else
changes; the file is laid out again with every bufferView in its old order, 4-byte aligned. A look for a test's reading only: no pair for placing comes of it."""
import sys, json, struct, os, shutil
def read(src):
    raw = open(src, 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    views = [bytearray(raw[b0 + v.get('byteOffset', 0):b0 + v.get('byteOffset', 0) + v['byteLength']]) for v in g['bufferViews']]; return g, views
def write(dst, g, views):
    out = bytearray()
    for v, b in zip(g['bufferViews'], views):
        while len(out) % 4: out += b'\0'
        v['byteOffset'] = len(out); v['byteLength'] = len(b); out += b
    while len(out) % 4: out += b'\0'
    g['buffers'][0]['byteLength'] = len(out); j = json.dumps(g, separators=(',', ':')).encode()
    while len(j) % 4: j += b' '
    open(dst, 'wb').write(b'glTF' + struct.pack('<II', 2, 12 + 8 + len(j) + 8 + len(out)) + struct.pack('<I', len(j)) + b'JSON' + j + struct.pack('<I', len(out)) + b'BIN\0' + out)
a, b, out, what = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4].split(','); os.makedirs(out, exist_ok=True)
for t in ('film', 'rough'):
    g, V = read('%s/vince-head.%s.glb' % (a, t)); h, U = read('%s/vince-head.%s.glb' % (b, t)); said = []
    nm = lambda G, n: [x for x in G['nodes'] if x.get('name') == n][0]
    for e in ('eyeball_L', 'eyeball_R'):
        if 'turn' in what: nm(g, e)['rotation'] = nm(h, e)['rotation']; said.append('%s turn' % e)
        if 'balls' in what:
            pa, pb = g['meshes'][nm(g, e)['mesh']]['primitives'][0], h['meshes'][nm(h, e)['mesh']]['primitives'][0]
            for k in ('POSITION', 'NORMAL'):
                x, y = g['accessors'][pa['attributes'][k]], h['accessors'][pb['attributes'][k]]; assert x['count'] == y['count'] and x['componentType'] == y['componentType'] and x.get('byteOffset', 0) == 0 and y.get('byteOffset', 0) == 0
                n = x['count'] * 12; assert len(V[x['bufferView']]) == n == len(U[y['bufferView']]), (len(V[x['bufferView']]), n); V[x['bufferView']][:] = U[y['bufferView']]
                for mm in ('min', 'max'):
                    if mm in y: x[mm] = y[mm]
                said.append('%s %s' % (e, k))
    if 'picture' in what:
        ia = [i for i in g['images'] if i['name'] == 'his_eyes'][0]; ib = [i for i in h['images'] if i['name'] == 'his_eyes'][0]; V[ia['bufferView']] = bytearray(U[ib['bufferView']]); said.append('his_eyes %d B' % len(U[ib['bufferView']]))
    write('%s/vince-head.%s.glb' % (out, t), g, V); print(t, said, os.path.getsize('%s/vince-head.%s.glb' % (out, t)), 'B')
if os.path.exists(a + '/fit_head.json'): shutil.copy(a + '/fit_head.json', out + '/fit_head.json')
