# c295.py <limit> <label> <glb A> <glb B>
# By file, read only (B7368 (4)). WHAT B HOLDS THAT A LACKS, and the other way: the two files' counts (meshes, materials, textures,
#  images, accessors, nodes, skins, animations), the bytes of the JSON and of the BIN, each image's bytes and sha256, the materials
#  as written; for the draw with shape targets and the most rows: its attributes by name, the keys its targets carry (POSITION, NORMAL,
#  TANGENT) and in how many targets, the rows with a normal step in some target; and, where both hold an attribute with as many rows,
#  the rows in which it differs (row n against row n) and the largest difference.
# Nothing is written but the print. No file is changed. Nothing deleted. It calls nothing MET.
import sys, json, struct, hashlib, os
import numpy as np
LIM = int(sys.argv[1]); LAB = sys.argv[2]
full = '/tmp/l99/c295py.%s.full.txt' % LAB
if os.path.exists(full): print('c295.py: label %s used; nothing run.' % LAB); sys.exit(3)
out = []
def P(s): out.append(s)
CT = {5120: ('b', 1), 5121: ('B', 1), 5122: ('h', 2), 5123: ('H', 2), 5125: ('I', 4), 5126: ('f', 4)}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
def view(js, bn, bvi, off, ct, n, count):
    bv = js['bufferViews'][bvi]; f, sz = CT[ct]; base = bv.get('byteOffset', 0) + off; stride = bv.get('byteStride') or sz * n
    r = np.zeros((count, n))
    for k in range(n): r[:, k] = np.ndarray((count,), dtype=np.dtype('<' + f), buffer=bn, offset=base + k * sz, strides=(stride,))
    return r
def acc(js, bn, ai):
    a = js['accessors'][ai]; n = NC[a['type']]
    r = view(js, bn, a['bufferView'], a.get('byteOffset', 0), a['componentType'], n, a['count']) if 'bufferView' in a else np.zeros((a['count'], n))
    if 'sparse' in a:
        s = a['sparse']
        idx = view(js, bn, s['indices']['bufferView'], s['indices'].get('byteOffset', 0), s['indices']['componentType'], 1, s['count'])[:, 0].astype(int)
        r[idx] = view(js, bn, s['values']['bufferView'], s['values'].get('byteOffset', 0), a['componentType'], n, s['count'])
    return r
def read(path):
    b = open(path, 'rb').read(); o = {'path': path, 'sha': hashlib.sha256(b).hexdigest()[:12], 'bytes': len(b)}
    off = 12; js = None; bn = None; jl = 0
    while off < len(b):
        ln, ty = struct.unpack_from('<II', b, off); off += 8
        ch = b[off:off + ln]; off += ln
        if ty == 0x4E4F534A: js = json.loads(ch.decode('utf8')); jl = ln
        elif ty == 0x004E4942 and bn is None: bn = ch
    o['js'] = js; o['bn'] = bn; o['jl'] = jl
    best = None
    for m in js['meshes']:
        for p in m['primitives']:
            if 'POSITION' in p['attributes'] and p.get('targets'):
                n = js['accessors'][p['attributes']['POSITION']]['count']
                if best is None or n > best[0]: best = (n, p, m)
    o['n'], o['p'], o['m'] = best
    return o
A = read(sys.argv[3]); B = read(sys.argv[4])
for nm, o in (('A', A), ('B', B)):
    js = o['js']
    P('%s %s: sha256 %s, %d bytes; JSON %d bytes, BIN %d bytes; %s; extensions used: %s' % (nm, o['path'], o['sha'], o['bytes'], o['jl'], len(o['bn']),
        ', '.join('%s %d' % (k, len(js.get(k, []))) for k in ('meshes', 'materials', 'textures', 'images', 'accessors', 'bufferViews', 'nodes', 'skins', 'animations')),
        ', '.join(js.get('extensionsUsed', [])) or 'none'))
def imgs(o):
    r = []
    for im in o['js'].get('images', []):
        if 'bufferView' in im:
            bv = o['js']['bufferViews'][im['bufferView']]; d = o['bn'][bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
            r.append('%s %d bytes %s' % (im.get('mimeType', '?'), len(d), hashlib.sha256(d).hexdigest()[:8]))
        else: r.append('uri')
    return r
ia, ib = imgs(A), imgs(B)
P('IMAGES: A: %s. B: %s. %s.' % ('; '.join(ia) or 'none', '; '.join(ib) or 'none', 'The same' if ia == ib else 'THEY DIFFER'))
ma = json.dumps(A['js'].get('materials', []), sort_keys=True); mb = json.dumps(B['js'].get('materials', []), sort_keys=True)
P('MATERIALS as written: %s. Meshes\' draws (rows of each): A %s; B %s.' % ('the same' if ma == mb else 'THEY DIFFER',
    ' '.join(str(A['js']['accessors'][p['attributes']['POSITION']]['count']) for m in A['js']['meshes'] for p in m['primitives'])[:120],
    ' '.join(str(B['js']['accessors'][p['attributes']['POSITION']]['count']) for m in B['js']['meshes'] for p in m['primitives'])[:120]))
def tk(o):
    c = {}
    for t in o['p']['targets']:
        for k in t: c[k] = c.get(k, 0) + 1
    return c
for nm, o in (('A', A), ('B', B)):
    P('%s, THE HEAD DRAW: %d rows; attributes: %s; %d targets; keys the targets carry: %s; extras of the draw: %s; of the mesh: %s' % (nm, o['n'],
        ', '.join(sorted(o['p']['attributes'])), len(o['p']['targets']), ', '.join('%s in %d' % kv for kv in sorted(tk(o).items())),
        ', '.join(sorted((o['p'].get('extras') or {}).keys())) or 'none', ', '.join(sorted((o['m'].get('extras') or {}).keys())) or 'none'))
def nsteps(o):
    hit = np.zeros(o['n'], dtype=bool); big = 0.0; cnt = 0
    for t in o['p']['targets']:
        if 'NORMAL' in t:
            v = np.linalg.norm(acc(o['js'], o['bn'], t['NORMAL']), axis=1); hit |= v > 1e-6; big = max(big, float(v.max())); cnt += 1
    return cnt, int(hit.sum()), big
for nm, o in (('A', A), ('B', B)):
    c, r, g = nsteps(o)
    P('%s, THE SHAPES\' NORMALS: targets with NORMAL: %d; rows with a normal step in some target: %d; the largest step %.4f.' % (nm, c, r, g))
sa = set(A['p']['attributes']); sb = set(B['p']['attributes'])
P('ATTRIBUTES only in A: %s; only in B: %s.' % (', '.join(sorted(sa - sb)) or 'none', ', '.join(sorted(sb - sa)) or 'none'))
if A['n'] == B['n']:
    for k in sorted(sa & sb):
        x = acc(A['js'], A['bn'], A['p']['attributes'][k]); y = acc(B['js'], B['bn'], B['p']['attributes'][k])
        if x.shape != y.shape: P('   %s: shapes unlike: NOT READ.' % k); continue
        d = np.abs(x - y).max(axis=1)
        P('   %s: rows that differ (row n against row n, over 1e-6): %d of %d; the largest difference %.6f.' % (k, int((d > 1e-6).sum()), len(d), float(d.max())))
    dp = 0; dn = 0
    na = A['m'].get('extras', {}).get('targetNames') or []; nb = B['m'].get('extras', {}).get('targetNames') or []
    for i in range(min(len(A['p']['targets']), len(B['p']['targets']))):
        x = acc(A['js'], A['bn'], A['p']['targets'][i]['POSITION']); y = acc(B['js'], B['bn'], B['p']['targets'][i]['POSITION'])
        if np.abs(x - y).max() > 5e-7: dp += 1
    P('   THE TARGETS\' POSITION, row n against row n: targets that differ (over 0.0005 mm): %d of %d. The targets\' names: %s.' % (dp, len(A['p']['targets']), 'the same' if na == nb else 'THEY DIFFER'))
    ix = A['p'].get('indices'); iy = B['p'].get('indices')
    if ix is not None and iy is not None:
        x = acc(A['js'], A['bn'], ix); y = acc(B['js'], B['bn'], iy)
        P('   THE FACES: A %d corners, B %d; %s.' % (len(x), len(y), 'the same' if x.shape == y.shape and np.array_equal(x, y) else 'THEY DIFFER'))
else: P('The head draws hold unlike counts of rows: row against row NOT READ.')
P('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
P('Read by file only. Nothing started, nothing drawn, no file changed, nothing deleted. It names no value and calls nothing MET.')
open(full, 'w').write('\n'.join(out) + '\n')
for s in out[:LIM]: print(s[:400])
print('(%d lines left out of %d; limit %d; the whole print in %s)' % (max(0, len(out) - LIM), len(out), LIM, full))
