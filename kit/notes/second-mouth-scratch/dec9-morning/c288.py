# c288.py <limit> <label> <glb X> <glb Y> [target name ...]
# By file, read only (B7324 (1)). Whose a change of skin shape targets is: the head's or the fit's.
#  X and Y are two head files (a head before the fit, a head after it, or two heads before it). From each: the draw with POSITION
#  and shape targets that holds the most rows. Y's rows under read: its skin rows (_PART 0) if Y holds _PART, else all its rows.
#  Each such row of Y is twinned with the rows of X that stand at the same place at rest (rounded to 0.001 mm). Where a place
#  holds several rows of X, the least difference among them is taken for each target.
#  For each shape target the two hold by name: the twinned rows where Y's move differs from X's (over 0.0005 mm), the greatest
#  difference in mm and its row. The targets named on the command line are printed first, whether they differ or not.
# Nothing is written but the print. No file is changed. Nothing deleted. It calls nothing MET.
import sys, json, struct, hashlib, os
import numpy as np
LIM = int(sys.argv[1]); LAB = sys.argv[2]; ASK = sys.argv[5:]
full = '/tmp/l99/c288py.%s.full.txt' % LAB
if os.path.exists(full): print('c288.py: label %s used; nothing run.' % LAB); sys.exit(3)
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
    blob = hashlib.sha1(b'blob %d\0' % len(b) + b).hexdigest()[:8]
    off = 12; js = None; bn = None
    while off < len(b):
        ln, ty = struct.unpack_from('<II', b, off); off += 8
        ch = b[off:off + ln]; off += ln
        if ty == 0x4E4F534A: js = json.loads(ch.decode('utf8'))
        elif ty == 0x004E4942 and bn is None: bn = ch
    best = None; draws = 0
    for m in js['meshes']:
        for p in m['primitives']:
            at = p['attributes']
            if 'POSITION' in at and p.get('targets'):
                draws += 1; n = js['accessors'][at['POSITION']]['count']
                if best is None or n > best[0]: best = (n, p, m)
    n, p, m = best
    pos = acc(js, bn, p['attributes']['POSITION'])
    prt = np.floor(acc(js, bn, p['attributes']['_PART'])[:, 0] + 0.5).astype(int) if '_PART' in p['attributes'] else None
    names = (m.get('extras') or {}).get('targetNames') or ['shape %d' % i for i in range(len(p['targets']))]
    tg = {}
    for i, t in enumerate(p['targets']):
        if 'POSITION' in t: tg[names[i]] = acc(js, bn, t['POSITION'])
    return {'path': path, 'sha': sha, 'blob': blob, 'bytes': len(b), 'pos': pos, 'prt': prt, 'tg': tg, 'names': [n_ for n_ in names if n_ in tg], 'draws': draws}
X = head_of(sys.argv[3]); Y = head_of(sys.argv[4])
for nm, H in (('X', X), ('Y', Y)):
    P('%s %s: sha256 %s, git blob %s, %d bytes; its draw with shape targets and the most rows: %d rows, %d shape targets, %s; draws with shape targets in the file: %d.' % (
        nm, H['path'], H['sha'], H['blob'], H['bytes'], len(H['pos']), len(H['tg']), ('_PART held: ' + ', '.join('part %d: %d' % (k, int((H['prt'] == k).sum())) for k in sorted(set(H['prt'].tolist())))) if H['prt'] is not None else 'no _PART', H['draws']))
ysel = np.where(Y['prt'] == 0)[0] if Y['prt'] is not None else np.arange(len(Y['pos']))
key = lambda v: tuple(int(round(c * 1e6)) for c in v)
at = {}
for i, v in enumerate(X['pos']): at.setdefault(key(v), []).append(i)
K = 1; cl = []
for y in ysel:
    c = at.get(key(Y['pos'][y]), []); cl.append(c); K = max(K, min(len(c), 12))
has = np.array([len(c) > 0 for c in cl]); yt = ysel[has]; cand = np.zeros((len(yt), K), dtype=int); j = 0
for c in cl:
    if not c: continue
    c = c[:K]; cand[j, :len(c)] = c; cand[j, len(c):] = c[0]; j += 1
P('ROWS OF Y UNDER READ (%s): %d. With a twin in X at the same place at rest: %d; with none: %d. Rows of Y whose place holds more than one row of X: %d (the most at one place: %d).' % (
    'its skin, _PART 0' if Y['prt'] is not None else 'all its rows; Y holds no _PART', len(ysel), len(yt), len(ysel) - len(yt), int(sum(1 for c in cl if len(c) > 1)), K))
common = [n for n in Y['names'] if n in X['tg']]
P('SHAPE TARGETS BY NAME: in both %d; in X alone %d (%s); in Y alone %d (%s).' % (len(common), len([n for n in X['names'] if n not in Y['tg']]), ', '.join([n for n in X['names'] if n not in Y['tg']][:12]) or 'none',
    len([n for n in Y['names'] if n not in X['tg']]), ', '.join([n for n in Y['names'] if n not in X['tg']][:12]) or 'none'))
res = {}
if len(yt):
    for n in common:
        ty = Y['tg'][n][yt]; tx = X['tg'][n]
        e = np.full(len(yt), np.inf)
        for k in range(K): e = np.minimum(e, np.linalg.norm(ty - tx[cand[:, k]], axis=1))
        e = e * 1000; df = np.where(e > 5e-4)[0]
        w = int(e.argmax())
        res[n] = (len(df), float(e[w]), int(yt[w]), int(cand[w, 0]), float(np.linalg.norm(tx[cand[:, 0]], axis=1).max() * 1000), float(np.linalg.norm(ty, axis=1).max() * 1000))
    def line(n):
        if n not in res: return '   TARGET %s: not held by both files by that name: NOT READ.' % n
        r = res[n]
        return '   TARGET %s: twinned rows whose move differs %d of %d; greatest difference %.4f mm (row %d of Y, row %d of X); the target\'s own greatest move on the twinned rows: X %.3f mm, Y %.3f mm.' % (n, r[0], len(yt), r[1], r[2], r[3], r[4], r[5])
    P('THE TARGETS ASKED:')
    for n in ASK: P(line(n))
    d = sorted([n for n in common if res[n][0] > 0], key=lambda n: -res[n][1])
    P('OVER ALL %d TARGETS HELD BY BOTH: targets in which some twinned row differs: %d. Greatest first:' % (len(common), len(d)))
    for n in d: P(line(n))
    P('TARGETS IN WHICH NO TWINNED ROW DIFFERS: %d.' % (len(common) - len(d)))
else: P('No row of Y has a twin in X: NOT READ.')
P('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
P('Read by file only. Nothing started, nothing drawn, no file changed, nothing deleted. It names no value and calls nothing MET.')
open(full, 'w').write('\n'.join(out) + '\n')
for s in out[:LIM]: print(s[:420])
print('(%d lines left out of %d; limit %d; the whole print in %s)' % (max(0, len(out) - LIM), len(out), LIM, full))
