"""By files alone: the draws of a head file (points, triangles, shapes), and beside another head file which draws' bytes differ.
python3 tip_counts.py <a.glb> <b.glb>   (a = the joined tip's, b = the read tree's)"""
import json, struct, hashlib, sys
import numpy as np
def load(p):
    d = open(p, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; g = json.loads(d[20:20 + n]); b = d[20 + n + 8:]
    return g, b, len(d), hashlib.sha256(d).hexdigest()[:8]
def view(g, b, vi, off, dt, ncomp, count):
    v = g['bufferViews'][vi]; o = v.get('byteOffset', 0) + off; return np.frombuffer(b, dt, count * ncomp, o).reshape(count, ncomp)
def acc(g, b, i):
    a = g['accessors'][i]
    if 'bufferView' not in a:
        ncomp = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]; dt = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; out = np.zeros((a['count'], ncomp), dt[a['componentType']]); sp = a.get('sparse')
        if sp:
            ix = view(g, b, sp['indices']['bufferView'], sp['indices'].get('byteOffset', 0), dt[sp['indices']['componentType']], 1, sp['count'])[:, 0]
            out[ix] = view(g, b, sp['values']['bufferView'], sp['values'].get('byteOffset', 0), dt[a['componentType']], ncomp, sp['count'])
        return out
    assert 'sparse' not in a
    v = g['bufferViews'][a['bufferView']]; ncomp = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
    dt = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}[a['componentType']]; st = v.get('byteStride') or np.dtype(dt).itemsize * ncomp
    o = v.get('byteOffset', 0) + a.get('byteOffset', 0); raw = np.frombuffer(b, np.uint8, st * (a['count'] - 1) + np.dtype(dt).itemsize * ncomp, o)
    if st == np.dtype(dt).itemsize * ncomp: return np.frombuffer(raw.tobytes(), dt).reshape(a['count'], ncomp)
    return np.stack([np.frombuffer(raw[k * st:k * st + np.dtype(dt).itemsize * ncomp].tobytes(), dt) for k in range(a['count'])])
def draws(p):
    g, b, sz, sh = load(p); out = {}
    for n in g['nodes']:
        if 'mesh' not in n: continue
        m = g['meshes'][n['mesh']]; pr = m['primitives'][0]; A = g['accessors']
        out[n['name']] = dict(prims=len(m['primitives']), points=A[pr['attributes']['POSITION']]['count'], tris=A[pr['indices']]['count'] // 3, shapes=len(pr.get('targets', [])), names=m.get('extras', {}).get('targetNames', []),
                              attrs={k: acc(g, b, v) for k, v in pr['attributes'].items()}, idx=acc(g, b, pr['indices']), tg=[acc(g, b, t['POSITION']) for t in pr.get('targets', [])], mat=g['materials'][pr['material']].get('name'), matj=json.dumps(g['materials'][pr['material']], sort_keys=True), extras={k: v for k, v in m.get('extras', {}).items() if k != 'targetNames'})
    return out, sz, sh, g
a, asz, ash, ga = draws(sys.argv[1]); b, bsz, bsh, gb = draws(sys.argv[2])
print('A %s %s %d B; B %s %s %d B' % (sys.argv[1], ash, asz, sys.argv[2], bsh, bsz))
print('draws A: %s' % ', '.join('%s %d pts %d tris %d shapes' % (k, v['points'], v['tris'], v['shapes']) for k, v in a.items()))
print('draws B: %s' % ', '.join('%s %d pts %d tris %d shapes' % (k, v['points'], v['tris'], v['shapes']) for k, v in b.items()))
for k in a:
    if k not in b: print('  %s: in A alone' % k); continue
    x, y = a[k], b[k]; d = []
    if x['points'] != y['points'] or x['tris'] != y['tris']: d.append('counts differ')
    else:
        if not np.array_equal(x['idx'], y['idx']): d.append('triangles: %d index rows differ' % int((x['idx'].reshape(-1, 3) != y['idx'].reshape(-1, 3)).any(1).sum()))
        for at in sorted(set(x['attrs']) | set(y['attrs'])):
            if at not in x['attrs'] or at not in y['attrs']: d.append('%s in one alone' % at); continue
            u, v = x['attrs'][at].astype(np.float64), y['attrs'][at].astype(np.float64); rows = (u != v).any(1)
            if rows.any(): d.append('%s: %d points differ, most %.6g' % (at, int(rows.sum()), float(np.abs(u - v).max())))
        if x['names'] != y['names']: d.append('shape names differ (%d against %d)' % (len(x['names']), len(y['names'])))
        else:
            ds = [(nm, int((s != t).any(1).sum()), float(np.abs(s - t).max())) for nm, s, t in zip(x['names'], x['tg'], y['tg']) if not np.array_equal(s, t)]
            if ds: d.append('shapes: %d of %d differ (%s)' % (len(ds), len(x['names']), '; '.join('%s %d pts, most %.4g' % q for q in ds[:6])))
    if x['matj'] != y['matj']: d.append('material differs: A %s | B %s' % (x['matj'][:160], y['matj'][:160]))
    if x['extras'] != y['extras']: d.append('extras differ: keys A %s, B %s' % (sorted(x['extras']), sorted(y['extras'])))
    print('  %s: %s' % (k, '; '.join(d) if d else 'the same in every attribute, index, shape, material and extra'))
for k in b:
    if k not in a: print('  %s: in B alone' % k)
if 'teeth_upper' in a:
    u, l = a['teeth_upper'], a['teeth_lower']; U, L = set(u['names']), set(l['names'])
    print('A, the two teeth draws as one: points %d, triangles %d; shapes upper %d, lower %d, both %d, union %d; point-shape rows %d -> %d; materials %s / %s; attributes %s / %s' % (u['points'] + l['points'], u['tris'] + l['tris'], len(U), len(L), len(U & L), len(U | L), u['points'] * len(U) + l['points'] * len(L), (u['points'] + l['points']) * len(U | L), u['mat'], l['mat'], sorted(u['attrs']), sorted(l['attrs'])))
