#!/usr/bin/env python3
"""cmp.py <A.glb> <B.glb> <tool dir>: B5188 (7): two fitted heads, files alone: the head draw's rows, triangles, attributes and shapes row for row (by part), the
other draws and the pictures by sha256, the json's nodes and extras. Nothing is changed."""
import sys, json, hashlib
sys.path.insert(0, sys.argv[3]); import glbio, numpy as np
ga, ba = glbio.load(sys.argv[1]); gb, bb = glbio.load(sys.argv[2]); A = glbio.read_draw(ga, ba, 'head'); B = glbio.read_draw(gb, bb, 'head')
print('file sha256', hashlib.sha256(open(sys.argv[1], 'rb').read()).hexdigest()[:12], hashlib.sha256(open(sys.argv[2], 'rb').read()).hexdigest()[:12])
print('rows', len(A['attrs']['POSITION']), len(B['attrs']['POSITION']), '| triangles', len(A['idx']), len(B['idx']), '| shapes', len(A['names']), len(B['names']), '| names the same and in the same order', A['names'] == B['names'])
if len(A['attrs']['POSITION']) == len(B['attrs']['POSITION']):
    part = np.round(A['attrs']['_PART'][:, 0]).astype(int); pb = np.round(B['attrs']['_PART'][:, 0]).astype(int)
    print('triangles the same', bool(np.array_equal(A['idx'], B['idx'])), '| _PART the same', bool(np.array_equal(part, pb)), '| rows by part', {int(p): int((part == p).sum()) for p in range(6)})
    byp = lambda m: {int(p): int((m & (part == p)).sum()) for p in range(6) if (m & (part == p)).any()}
    for k in A['attrs']:
        d = np.abs(A['attrs'][k].astype(float) - B['attrs'][k].astype(float)).max(1); m = d > 0
        g = float(np.linalg.norm(A['attrs'][k].astype(float) - B['attrs'][k].astype(float), axis=1).max())
        print(' attribute', k, 'rows that differ', int(m.sum()), 'by part', byp(m), 'greatest', round(g * (1000 if k == 'POSITION' else 1), 5), 'mm' if k == 'POSITION' else '')
    n = 0
    for i, nm in enumerate(A['names']):
        if nm not in B['names']: print(' shape in A alone', nm); continue
        D = A['targets'][i].astype(float) - B['targets'][B['names'].index(nm)].astype(float); m = np.abs(D).max(1) > 0
        if m.any():
            n += 1; far = np.linalg.norm(D, axis=1) * 1000
            print(' shape', nm, 'rows that differ', int(m.sum()), 'by part', byp(m), 'greatest mm', round(float(far.max()), 4), '| over 0.01 mm', byp(far > 0.01), '| over 0.1 mm', byp(far > 0.1))
    print('shapes with a row that differs', n, 'of', len(A['names']))
    if 'targetNormals' in A and A.get('targetNormals') is not None:
        nn = 0
        for i, nm in enumerate(A['names']):
            x, y = A['targetNormals'][i], B['targetNormals'][B['names'].index(nm)]
            if (x is None) != (y is None) or (x is not None and not np.array_equal(x, y)): nn += 1
        print('shapes whose normal steps differ', nn)
im = lambda g, b: [hashlib.sha256(bytes(b[g['bufferViews'][i['bufferView']].get('byteOffset', 0):][:g['bufferViews'][i['bufferView']]['byteLength']])).hexdigest()[:12] for i in g.get('images', [])]
ia, ib = im(ga, ba), im(gb, bb); print('pictures', len(ia), len(ib), 'differing', [(k, x, y) for k, (x, y) in enumerate(zip(ia, ib)) if x != y])
strip = lambda g: json.dumps({k: v for k, v in g.items() if k not in ('accessors', 'bufferViews', 'buffers', 'meshes')}, sort_keys=True)
print('json outside accessors, bufferViews, buffers, meshes the same', strip(ga) == strip(gb))
for k in ('nodes', 'materials', 'textures', 'samplers', 'skins'):
    if json.dumps(ga.get(k), sort_keys=True) != json.dumps(gb.get(k), sort_keys=True): print(' differs:', k, [(i, x.get('name')) for i, (x, y) in enumerate(zip(ga.get(k, []), gb.get(k, []))) if json.dumps(x, sort_keys=True) != json.dumps(y, sort_keys=True)][:8], len(ga.get(k, [])), len(gb.get(k, [])))
ma = [m.get('extras') for m in ga['meshes']]; mb = [m.get('extras') for m in gb['meshes']]
print('mesh extras the same', json.dumps(ma, sort_keys=True) == json.dumps(mb, sort_keys=True), '| mesh weights the same', [m.get('weights') for m in ga['meshes']] == [m.get('weights') for m in gb['meshes']])
