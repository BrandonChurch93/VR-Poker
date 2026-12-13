# c291.py <limit> <label> <head glb X> <head glb Y> [target name ...]
# By file, read only (B7348 (5)). Two head files, their draw with shape targets and the most rows. HOW MANY TARGETS TRULY DIFFER.
#  THE ORDER MAP: rows are grouped by place at rest (to 0.001 mm). Where a place holds as many rows in Y as in X, Y's first row there is
#  paired with X's first, the second with the second, and so on. Places with unlike counts and places of Y not in X are left out and counted.
#  THE SECOND READ, free of the map: a row of Y counts as differing only if its move differs from EVERY row of X at its place.
#  A move differs when it is over 0.0005 mm apart. The targets named are printed first, then all that differ, greatest first.
# Nothing is written but the print. No file is changed. Nothing deleted. It calls nothing MET.
import sys, json, struct, hashlib, os
import numpy as np
LIM = int(sys.argv[1]); LAB = sys.argv[2]; ASK = sys.argv[5:]
full = '/tmp/l99/c291py.%s.full.txt' % LAB
if os.path.exists(full): print('c291.py: label %s used; nothing run.' % LAB); sys.exit(3)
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
            if 'POSITION' in at and p.get('targets'):
                n = js['accessors'][at['POSITION']]['count']
                if best is None or n > best[0]: best = (n, p, m)
    n, p, m = best
    pos = acc(js, bn, p['attributes']['POSITION'])
    names = (m.get('extras') or {}).get('targetNames') or ['shape %d' % i for i in range(len(p['targets']))]
    tg = {}
    for i, t in enumerate(p['targets']):
        if 'POSITION' in t: tg[names[i]] = acc(js, bn, t['POSITION'])
    return {'path': path, 'sha': sha, 'pos': pos, 'tg': tg}
X = head_of(sys.argv[3]); Y = head_of(sys.argv[4])
P('X %s: sha256 %s, %d rows, %d targets. Y %s: sha256 %s, %d rows, %d targets.' % (X['path'], X['sha'], len(X['pos']), len(X['tg']), Y['path'], Y['sha'], len(Y['pos']), len(Y['tg'])))
key = lambda v: tuple(int(round(c * 1e6)) for c in v)
gx = {}; gy = {}
for i, v in enumerate(X['pos']): gx.setdefault(key(v), []).append(i)
for i, v in enumerate(Y['pos']): gy.setdefault(key(v), []).append(i)
py = []; px = []; unlike_places = 0; unlike_rows = 0; notwin = 0; sy = []; sx = []; multi = []
for k, ry in gy.items():
    rx = gx.get(k)
    if rx is None: notwin += len(ry); continue
    if len(rx) == len(ry): py.extend(ry); px.extend(rx)
    else: unlike_places += 1; unlike_rows += len(ry)
    for y in ry:
        if len(rx) == 1: sy.append(y); sx.append(rx[0])
        else: multi.append((y, rx))
o = np.argsort(py); py = np.array(py, dtype=int)[o]; px = np.array(px, dtype=int)[o]
sy = np.array(sy, dtype=int); sx = np.array(sx, dtype=int)
fall = int((np.diff(px) < 0).sum()) if len(px) > 1 else 0
P('PLACES: X %d, Y %d. ROWS OF Y PAIRED BY THE ORDER MAP: %d of %d; left out: %d rows at %d places with unlike counts, %d rows at places not in X. Paired rows whose row of X lies under the row before: %d.' % (
    len(gx), len(gy), len(py), len(Y['pos']), unlike_rows, unlike_places, notwin, fall))
P('ROWS OF Y AT A PLACE WITH ONE ROW OF X: %d; with several rows of X: %d.' % (len(sy), len(multi)))
both = [n for n in Y['tg'] if n in X['tg']]
rows = []
for n in both:
    a = Y['tg'][n]; b = X['tg'][n]
    e = np.linalg.norm(a[py] - b[px], axis=1) * 1000 if len(py) else np.zeros(0)
    c1 = int((e > 5e-4).sum()); m1 = float(e.max()) if len(e) else 0.0; w = int(e.argmax()) if len(e) else 0
    e2 = np.linalg.norm(a[sy] - b[sx], axis=1) * 1000 if len(sy) else np.zeros(0)
    c2 = int((e2 > 5e-4).sum()); m2 = float(e2.max()) if len(e2) else 0.0
    for y, rx in multi:
        d = float((np.linalg.norm(b[rx] - a[y], axis=1) * 1000).min())
        if d > 5e-4: c2 += 1
        if d > m2: m2 = d
    rows.append((n, c1, m1, int(py[w]) if len(py) else -1, int(px[w]) if len(px) else -1, c2, m2))
d1 = [r for r in rows if r[1] > 0]; d2 = [r for r in rows if r[5] > 0]
P('TARGETS HELD BY BOTH: %d. BY THE ORDER MAP, targets in which some paired row differs: %d. BY THE SECOND READ (differs from every row of X at its place): %d. In both reads: %d.' % (
    len(both), len(d1), len(d2), len([r for r in rows if r[1] > 0 and r[5] > 0])))
fmt = lambda r: '   TARGET %s: by the order map %d rows differ, greatest %.4f mm (row %d of Y, row %d of X); by the second read %d rows, greatest %.4f mm.' % r
for n in ASK:
    hit = [r for r in rows if r[0] == n]
    P(fmt(hit[0]) if hit else '   TARGET %s: not held by both: NOT READ.' % n)
P('ALL THAT DIFFER IN EITHER READ, greatest first (%d):' % len([r for r in rows if r[1] > 0 or r[5] > 0]))
for r in sorted([r for r in rows if r[1] > 0 or r[5] > 0], key=lambda r: -max(r[2], r[6])): P(fmt(r))
P('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
P('Read by file only. Nothing started, nothing drawn, no file changed, nothing deleted. It names no value and calls nothing MET.')
open(full, 'w').write('\n'.join(out) + '\n')
for s in out[:LIM]: print(s[:400])
print('(%d lines left out of %d; limit %d; the whole print in %s)' % (max(0, len(out) - LIM), len(out), LIM, full))
