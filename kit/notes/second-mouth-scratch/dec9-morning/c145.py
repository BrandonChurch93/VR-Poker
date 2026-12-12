#!/usr/bin/env python3
# c145.py <print limit> <base film glb> <control film glb> <control rows> <control mm> <film glb> [<film glb> ...]
# B6747 (2), by file. No draw, no make. Writes nothing. Every line stands beside the path and hash of the two files it was read from.
# Everything of each file but the head draw's shapes (c144.py read those): every draw of every mesh (the head's, the two teeth draws and
# any other): its points, its triangles (the index store), every store of its points by name (POSITION, NORMAL, the part numbers, colours,
# joints, weights and any other), its material number, its shapes' count; and the file's nodes, scenes, skins (with the bind matrices),
# materials, textures, samplers, pictures (by the hash of their bytes), animations and the lists of extensions, each as written in the file.
# A store is "the same" when every number of it is the base's to the last bit as read; else the rows off and the largest difference are said.
# CONTROL FIRST: the control film's head POSITION against the base's must be off in exactly <control rows> rows, each by <control mm>
#   (to 0.001), and its triangles the base's. With eb1 that is c143's number, 6 rows by 1.000 mm. If not, it prints and stops.
import sys, json, struct, hashlib
import numpy as np
LIM = int(sys.argv[1]); BASE = sys.argv[2]; CTL = sys.argv[3]; CN = int(sys.argv[4]); CMM = float(sys.argv[5]); FILMS = sys.argv[6:]
lines = []
def out(s): lines.append(s)
def done(code=0):
    for s in lines[:LIM]: print(s[:2600])
    print('(%d lines left out of %d; limit %d)' % (max(0, len(lines) - LIM), len(lines), LIM)); sys.exit(code)
DT = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16, 'MAT3': 9, 'MAT2': 4}
NORM = {5120: 127.0, 5121: 255.0, 5122: 32767.0, 5123: 65535.0}
class F:
    def __init__(self, path):
        raw = open(path, 'rb').read(); jl = struct.unpack('<I', raw[12:16])[0]; self.J = json.loads(raw[20:20 + jl]); self.B = raw[20 + jl + 8:]
        self.tag = '[%s %s]' % (path, hashlib.sha256(raw).hexdigest()[:8]); self.size = len(raw)
    def view(self, bvi, off2, dt, n, nc):
        bv = self.J['bufferViews'][bvi]; off = bv.get('byteOffset', 0) + off2; size = np.dtype(dt).itemsize * nc; st = bv.get('byteStride', size)
        if st == size: return np.frombuffer(self.B, dtype=dt, count=n * nc, offset=off).reshape(n, nc)
        return np.array([np.frombuffer(self.B, dtype=dt, count=nc, offset=off + k * st) for k in range(n)])
    def acc(self, i):
        a = self.J['accessors'][i]; n = a['count']; nc = NC[a['type']]; dt = DT[a['componentType']]
        arr = self.view(a['bufferView'], a.get('byteOffset', 0), dt, n, nc).astype(np.float64) if 'bufferView' in a else np.zeros((n, nc))
        arr = arr.copy()
        if 'sparse' in a:
            s = a['sparse']; k = s['count']
            idx = self.view(s['indices']['bufferView'], s['indices'].get('byteOffset', 0), DT[s['indices']['componentType']], k, 1)[:, 0].astype(int)
            arr[idx] = self.view(s['values']['bufferView'], s['values'].get('byteOffset', 0), dt, k, nc).astype(np.float64)
        if a.get('normalized') and a['componentType'] in NORM: arr = np.maximum(arr / NORM[a['componentType']], -1.0)
        return arr
    def picture(self, im):
        if 'bufferView' not in im: return 'uri ' + str(im.get('uri'))[:40]
        bv = self.J['bufferViews'][im['bufferView']]; o = bv.get('byteOffset', 0); return '%d B %s' % (bv['byteLength'], hashlib.sha256(self.B[o:o + bv['byteLength']]).hexdigest()[:8])
def cmp(a, b):
    if a.shape != b.shape: return None, 'NOT THE SAME SHAPE (%s against %s)' % (a.shape, b.shape)
    d = np.abs(a - b); rows = int((d.max(axis=1) > 0).sum()) if len(d) else 0
    return rows, ('the same' if rows == 0 else '%d rows off, the largest %.6g' % (rows, float(d.max())))
def headprim(X):
    best = None
    for m in X.J['meshes']:
        for p in m['primitives']:
            c = X.J['accessors'][p['attributes']['POSITION']]['count']
            if best is None or c > best[0]: best = (c, p)
    return best[1]
B0 = F(BASE)
out('BASE %s: %d B; meshes %d (%s); nodes %d; skins %d; materials %d; pictures %d; animations %d' % (B0.tag, B0.size, len(B0.J['meshes']), ', '.join('%s:%d' % (m.get('name', '?'), len(m['primitives'])) for m in B0.J['meshes']),
    len(B0.J.get('nodes', [])), len(B0.J.get('skins', [])), len(B0.J.get('materials', [])), len(B0.J.get('images', [])), len(B0.J.get('animations', []))))
C = F(CTL); pb = headprim(B0); pc = headprim(C); Pb = B0.acc(pb['attributes']['POSITION']); Pc = C.acc(pc['attributes']['POSITION'])
if Pb.shape != Pc.shape: out('CONTROL FAILED: %s head points %s against %s; stopped here' % (C.tag, Pc.shape, Pb.shape)); done(2)
dl = np.linalg.norm((Pc - Pb) * 1000, axis=1); w = np.where(dl > 0.0005)[0]; tri = cmp(C.acc(pc['indices']), B0.acc(pb['indices']))
okc = len(w) == CN and bool(np.all(np.abs(dl[w] - CMM) <= 0.001)) and tri[0] == 0
out('CONTROL %s against %s: the head\'s POSITION off in %d rows (said %d), lengths %.3f to %.3f mm (said %.3f); its triangles %s: %s' % (C.tag, B0.tag, len(w), CN, float(dl[w].min()) if len(w) else 0.0, float(dl[w].max()) if len(w) else 0.0, CMM, tri[1], 'HELD' if okc else 'FAILED; stopped here'))
if not okc: done(2)
def J_same(a, b): return json.dumps(a, sort_keys=True) == json.dumps(b, sort_keys=True)
for f in FILMS:
    X = F(f); t = '%s against %s' % (X.tag, B0.tag); notsame = 0
    out('%s: %d B against %d B; meshes %d against %d' % (t, X.size, B0.size, len(X.J['meshes']), len(B0.J['meshes'])))
    for mi in range(min(len(X.J['meshes']), len(B0.J['meshes']))):
        mx = X.J['meshes'][mi]; mb = B0.J['meshes'][mi]
        if mx.get('name') != mb.get('name') or len(mx['primitives']) != len(mb['primitives']):
            out(' %s mesh %d: NOT THE SAME NAME OR DRAW COUNT: %s:%d against %s:%d' % (t, mi, mx.get('name'), len(mx['primitives']), mb.get('name'), len(mb['primitives']))); notsame += 1; continue
        for pi in range(len(mx['primitives'])):
            px = mx['primitives'][pi]; pbb = mb['primitives'][pi]; said = []
            ix = cmp(X.acc(px['indices']), B0.acc(pbb['indices'])) if 'indices' in px and 'indices' in pbb else (None, 'NO INDEX STORE IN ONE')
            said.append('triangles (%d index numbers) %s' % (X.J['accessors'][px['indices']]['count'] if 'indices' in px else 0, ix[1])); notsame += 0 if ix[0] == 0 else 1
            keys = sorted(set(px['attributes']) | set(pbb['attributes']))
            for k in keys:
                if k not in px['attributes'] or k not in pbb['attributes']: said.append('%s IN ONE FILE ONLY (%s)' % (k, 'the film' if k in px['attributes'] else 'the base')); notsame += 1; continue
                r = cmp(X.acc(px['attributes'][k]), B0.acc(pbb['attributes'][k])); said.append('%s %s' % (k, r[1])); notsame += 0 if r[0] == 0 else 1
            tx = px.get('targets', []); tb = pbb.get('targets', [])
            for k in sorted({q for t_ in tx + tb for q in t_}):
                sa = sum(1 for t_ in tx if k in t_); sb_ = sum(1 for t_ in tb if k in t_); off = 0; big = 0.0
                for a_, b_ in zip(tx, tb):
                    if k not in a_ and k not in b_: continue
                    A = X.acc(a_[k]) if k in a_ else None; Bq = B0.acc(b_[k]) if k in b_ else None
                    if A is None: A = np.zeros_like(Bq)
                    if Bq is None: Bq = np.zeros_like(A)
                    r = cmp(A, Bq)
                    if r[0] != 0: off += 1; big = max(big, float(np.abs(A - Bq).max())) if r[0] else big
                said.append('the shapes\' %s steps: stores %d against %d, off the base\'s in %d of %d shapes%s' % (k, sa, sb_, off, min(len(tx), len(tb)), (', the largest %.6g' % big) if off else ''))
                if pbb is not pb: notsame += off
            oth = []
            for k in ('material', 'mode'):
                if px.get(k) != pbb.get(k): oth.append('%s %s against %s' % (k, px.get(k), pbb.get(k)))
            if len(px.get('targets', [])) != len(pbb.get('targets', [])): oth.append('shapes %d against %d' % (len(px.get('targets', [])), len(pbb.get('targets', []))))
            if not J_same(mx.get('extras'), mb.get('extras')): oth.append('the mesh\'s extras differ')
            if not J_same(mx.get('weights'), mb.get('weights')): oth.append('the mesh\'s weights differ')
            notsame += len(oth)
            out(' %s mesh %s draw %d: %d points against %d; %s; material %s, shapes %d%s' % (t, mx.get('name', '?'), pi, X.J['accessors'][px['attributes']['POSITION']]['count'], B0.J['accessors'][pbb['attributes']['POSITION']]['count'],
                '; '.join(said), px.get('material'), len(px.get('targets', [])), ('; NOT THE SAME: ' + '; '.join(oth)) if oth else '; material number, mode, shapes\' count, extras and weights the same'))
    said = []
    for k in ('nodes', 'scenes', 'scene', 'materials', 'textures', 'samplers', 'animations', 'extensionsUsed', 'extensionsRequired', 'cameras', 'asset'):
        a = X.J.get(k); b = B0.J.get(k)
        if k == 'animations' and a and b:
            same = len(a) == len(b) and all(J_same([c.get('target') for c in x.get('channels', [])], [c.get('target') for c in y.get('channels', [])]) and
                all(cmp(X.acc(s[q]), B0.acc(u[q]))[0] == 0 for s, u in zip(x.get('samplers', []), y.get('samplers', [])) for q in ('input', 'output')) for x, y in zip(a, b))
        else: same = J_same(a, b)
        n_ = len(a) if isinstance(a, list) else (0 if a is None else 1)
        if same: said.append('%s (%d) the same' % (k, n_))
        else:
            notsame += 1; det = ''
            if isinstance(a, list) and isinstance(b, list):
                bad = [i for i in range(min(len(a), len(b))) if not J_same(a[i], b[i])]
                det = ': %d against %d; off at %s' % (len(a), len(b), ', '.join('%d %s (keys %s)' % (i, a[i].get('name', '') if isinstance(a[i], dict) else '', ','.join(sorted(q for q in set(a[i]) | set(b[i]) if not J_same(a[i].get(q), b[i].get(q)))) if isinstance(a[i], dict) and isinstance(b[i], dict) else '?') for i in bad[:6]))
            said.append('%s NOT THE SAME%s' % (k, det))
    out(' %s the file\'s lists as written: %s' % (t, '; '.join(said)))
    sx = X.J.get('skins', []); sb = B0.J.get('skins', []); said = []
    for i in range(min(len(sx), len(sb))):
        jn = sx[i].get('joints') == sb[i].get('joints') and sx[i].get('skeleton') == sb[i].get('skeleton')
        ib = cmp(X.acc(sx[i]['inverseBindMatrices']), B0.acc(sb[i]['inverseBindMatrices'])) if 'inverseBindMatrices' in sx[i] and 'inverseBindMatrices' in sb[i] else (0 if ('inverseBindMatrices' in sx[i]) == ('inverseBindMatrices' in sb[i]) else None, 'none in both' if 'inverseBindMatrices' not in sx[i] and 'inverseBindMatrices' not in sb[i] else 'IN ONE ONLY')
        said.append('skin %d: joints %s (%d); bind matrices %s' % (i, 'the same' if jn else 'NOT THE SAME', len(sx[i].get('joints', [])), ib[1])); notsame += (0 if jn else 1) + (0 if ib[0] == 0 else 1)
    if len(sx) != len(sb): notsame += 1
    out(' %s skins %d against %d%s' % (t, len(sx), len(sb), (': ' + '; '.join(said)) if said else ''))
    ia = [X.picture(im) for im in X.J.get('images', [])]; ib_ = [B0.picture(im) for im in B0.J.get('images', [])]
    if ia != ib_: notsame += 1
    out(' %s pictures %d against %d, by bytes: %s%s' % (t, len(ia), len(ib_), 'the same' if ia == ib_ else 'NOT THE SAME', (' (' + ', '.join(ia[:8]) + ')') if ia else ''))
    out(' %s THE SUM: things not the base\'s, the head draw\'s shapes aside: %d' % (t, notsame))
out('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. These are the base\'s. No draw; no count counted anew.')
done()
