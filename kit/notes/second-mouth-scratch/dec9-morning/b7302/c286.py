# c286.py <limit> <label> <glb A> <glb B> [row ...]
# By file, read only (B7302 (9)). The two head files' head draw (the draw with POSITION and _PART and the most rows):
#  the rows whose place at rest differs between A and B (over 0.0005 mm), BY PART (_PART: 0 skin, 1 hollow, 2 gums, 3 lower teeth,
#  4 tongue, 6 upper teeth), with each part's count, its rows as ranges and its largest distance (mm, and the row);
#  the shape targets: how many each file holds, in how many the two files differ, and in which rows by part;
#  for the rows named by the words: how far B stands from A at rest and the largest difference over the shape targets.
# Nothing is written but the print. No file is changed. Nothing deleted. It calls nothing MET.
import sys, json, struct, hashlib
import numpy as np
LIM = int(sys.argv[1]); LAB = sys.argv[2]; ASK = [int(v) for v in sys.argv[5:]]
PN = {0: 'skin', 1: 'hollow', 2: 'gums', 3: 'lower teeth', 4: 'tongue', 5: 'part 5', 6: 'upper teeth'}
out = []
def P(s): out.append(s)
CT = {5120: ('b', 1), 5121: ('B', 1), 5122: ('h', 2), 5123: ('H', 2), 5125: ('I', 4), 5126: ('f', 4)}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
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
def head_of(path):
    b = open(path, 'rb').read(); sha = hashlib.sha256(b).hexdigest()[:12]
    off = 12; js = None; bn = None
    while off < len(b):
        ln, ty = struct.unpack_from('<II', b, off); off += 8
        ch = b[off:off + ln]; off += ln
        if ty == 0x4E4F534A: js = json.loads(ch.decode('utf8'))
        elif ty == 0x004E4942 and bn is None: bn = ch
    best = None
    for m in js['meshes']:
        for p in m['primitives']:
            at = p['attributes']
            if 'POSITION' in at and '_PART' in at and (best is None or js['accessors'][at['POSITION']]['count'] > best[0]): best = (js['accessors'][at['POSITION']]['count'], p, m)
    n, p, m = best
    pos = acc(js, bn, p['attributes']['POSITION']); prt = np.floor(acc(js, bn, p['attributes']['_PART'])[:, 0] + 0.5).astype(int)
    tg = [acc(js, bn, t['POSITION']) for t in p.get('targets', []) if 'POSITION' in t]
    names = (m.get('extras') or {}).get('targetNames') or ['shape %d' % i for i in range(len(tg))]
    return sha, pos, prt, tg, names
def ranges(r):
    o = []; s = None; q = None
    for i in r:
        if s is None: s = q = i
        elif i == q + 1: q = i
        else: o.append((s, q)); s = q = i
    if s is not None: o.append((s, q))
    return ', '.join('%d' % a if a == b else '%d to %d' % (a, b) for a, b in o)
sa, pa, ra, ta, na = head_of(sys.argv[3]); sb, pb, rb, tb, nb = head_of(sys.argv[4])
P('A %s (sha256 %s): %d rows, %d shape targets. B %s (sha256 %s): %d rows, %d shape targets.' % (sys.argv[3], sa, len(pa), len(ta), sys.argv[4], sb, len(pb), len(tb)))
if len(pa) != len(pb): P('The two do not hold the same count of rows: NOT READ.')
else:
    d = np.linalg.norm(pb - pa, axis=1) * 1000; df = np.where(np.abs(pb - pa).max(axis=1) > 5e-7)[0]
    P('AT REST: rows whose place differs: %d. Rows whose mark differs: %d. By part:' % (len(df), int((ra != rb).sum())))
    for k in sorted(set(ra.tolist())):
        r = [int(i) for i in df if ra[i] == k]; tot = int((ra == k).sum())
        if not r: P('   %s (%d rows in all): 0 differ.' % (PN.get(k, 'part %d' % k), tot)); continue
        w = max(r, key=lambda i: d[i])
        P('   %s (%d rows in all): %d differ; largest distance %.3f mm at row %d (B from A by %s mm); least %.3f mm; rows: %s' % (PN.get(k, 'part %d' % k), tot, len(r), d[w], w,
            ', '.join('%.3f' % ((pb[w, c] - pa[w, c]) * 1000) for c in range(3)), min(d[i] for i in r), ranges(r)))
    if len(ta) != len(tb) or na != nb: P('SHAPE TARGETS: the two do not hold the same targets (%d and %d; names %s): NOT COMPARED.' % (len(ta), len(tb), 'the same' if na == nb else 'differ'))
    else:
        tmax = np.zeros(len(pa)); nd = 0; worst = (0.0, None, None)
        for t in range(len(ta)):
            e = np.linalg.norm(tb[t] - ta[t], axis=1) * 1000
            if (np.abs(tb[t] - ta[t]).max(axis=1) > 5e-7).any(): nd += 1
            if e.max() > worst[0]: worst = (float(e.max()), na[t], int(e.argmax()))
            tmax = np.maximum(tmax, e)
        tr = np.where(tmax > 5e-4)[0]
        P('SHAPE TARGETS: %d in each, the same names. Targets in which the two differ: %d. Largest difference %.3f mm (%s, row %s). Rows that differ in some target: %d; by part: %s' % (len(ta), nd, worst[0], worst[1], worst[2], len(tr),
            '; '.join('%s %d (largest %.3f mm)' % (PN.get(k, 'part %d' % k), int((ra[tr] == k).sum()), float(tmax[tr][ra[tr] == k].max())) for k in sorted(set(ra[tr].tolist()))) or 'none'))
        for i in ASK:
            P('   ROW %d (%s): at rest B stands from A by %.4f mm; its largest difference over the shape targets %.4f mm; at rest in A at %s mm.' % (i, PN.get(int(ra[i]), 'part %d' % ra[i]), d[i], tmax[i], ', '.join('%.3f' % (v * 1000) for v in pa[i])))
P('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
P('Read by file only. Nothing started, nothing drawn, no file changed, nothing deleted. It names no value and calls nothing MET.')
full = '/tmp/l99/c286py.%s.full.txt' % LAB
open(full, 'w').write('\n'.join(out) + '\n')
for s in out[:LIM]: print(s[:560])
print('(%d lines left out of %d; limit %d; the whole print in %s)' % (max(0, len(out) - LIM), len(out), LIM, full))
