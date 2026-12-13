# c289.py <limit> <label> <head glb X> <film glb Y> <film glb Z | none> [target name ...]
# By file, read only (B7339 (2)). The skin rows of the film head Y (_PART 0) that have NO twin in its head file X (no row of X at
#  the same place at rest, rounded to 0.001 mm): how many, which rows, where they lie (their box in mm; how far each stands from
#  the nearest row of X at rest; how far from the nearest row of the lip loop, the loop being Y's skin rows that stand where a
#  row of the mouth's piece stands, rounded to 0.01 mm), and whether the shape targets named move them: the rows moved (over
#  0.0005 mm), the greatest move, and how far that move stands from the move of the nearest row of X.
#  With a second film head Z of the same count of rows: on those rows, how far Z stands from Y at rest and in each target named,
#  and how many of ALL the skin rows that differ between Y and Z in that target are among them.
# Nothing is written but the print. No file is changed. Nothing deleted. It calls nothing MET.
import sys, json, struct, hashlib, os
import numpy as np
LIM = int(sys.argv[1]); LAB = sys.argv[2]; ZP = sys.argv[5]; ASK = sys.argv[6:]
full = '/tmp/l99/c289py.%s.full.txt' % LAB
if os.path.exists(full): print('c289.py: label %s used; nothing run.' % LAB); sys.exit(3)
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
    prt = np.floor(acc(js, bn, p['attributes']['_PART'])[:, 0] + 0.5).astype(int) if '_PART' in p['attributes'] else None
    names = (m.get('extras') or {}).get('targetNames') or ['shape %d' % i for i in range(len(p['targets']))]
    tg = {}
    for i, t in enumerate(p['targets']):
        if 'POSITION' in t: tg[names[i]] = acc(js, bn, t['POSITION'])
    return {'path': path, 'sha': sha, 'pos': pos, 'prt': prt, 'tg': tg}
def ranges(r):
    o = []; s = None; q = None
    for i in r:
        if s is None: s = q = i
        elif i == q + 1: q = i
        else: o.append((s, q)); s = q = i
    if s is not None: o.append((s, q))
    return ', '.join('%d' % a if a == b else '%d to %d' % (a, b) for a, b in o)
def three(v): return 'least %.3f, middle %.3f, greatest %.3f mm' % (float(np.min(v)), float(np.median(v)), float(np.max(v)))
X = head_of(sys.argv[3]); Y = head_of(sys.argv[4]); Z = head_of(ZP) if ZP != 'none' else None
P('X (the head file) %s: sha256 %s, %d rows. Y (the film head) %s: sha256 %s, %d rows.%s' % (X['path'], X['sha'], len(X['pos']), Y['path'], Y['sha'], len(Y['pos']),
    '' if Z is None else ' Z (the other film head) %s: sha256 %s, %d rows.' % (Z['path'], Z['sha'], len(Z['pos']))))
if Y['prt'] is None: P('Y holds no _PART: NOT READ.')
else:
    skin = np.where(Y['prt'] == 0)[0]
    key = lambda v: tuple(int(round(c * 1e6)) for c in v)
    at = set(key(v) for v in X['pos'])
    U = np.array([i for i in skin if key(Y['pos'][i]) not in at], dtype=int)
    P('SKIN ROWS OF Y WITH NO TWIN IN X: %d of %d. Rows: %s' % (len(U), len(skin), ranges(U.tolist())))
    if len(U):
        pu = Y['pos'][U] * 1000
        P('WHERE THEY LIE: x %.3f to %.3f mm, y %.3f to %.3f mm, z %.3f to %.3f mm. (All of Y\'s skin: x %.1f to %.1f, y %.1f to %.1f, z %.1f to %.1f mm.)' % (
            pu[:, 0].min(), pu[:, 0].max(), pu[:, 1].min(), pu[:, 1].max(), pu[:, 2].min(), pu[:, 2].max(),
            *[f(Y['pos'][skin][:, c]) * 1000 for c in range(3) for f in (np.min, np.max)]))
        dX = np.linalg.norm(pu[:, None, :] - X['pos'][None, :, :] * 1000, axis=2); nx = dX.argmin(axis=1); dn = dX.min(axis=1)
        P('FROM THE NEAREST ROW OF X AT REST: %s.' % three(dn))
        k2 = lambda v: tuple(int(round(c * 1e5)) for c in v)
        pk = set(k2(v) for v in Y['pos'][Y['prt'] != 0])
        loop = np.array([i for i in skin if k2(Y['pos'][i]) in pk], dtype=int)
        inl = np.isin(U, loop)
        if len(loop):
            dl = np.linalg.norm(pu[:, None, :] - Y['pos'][loop][None, :, :] * 1000, axis=2).min(axis=1)
            P('THE LIP LOOP OF Y: %d rows. Of the %d rows with no twin, %d are loop rows; from the nearest loop row: %s; within 2 mm of a loop row: %d; within 5 mm: %d; within 10 mm: %d.' % (
                len(loop), len(U), int(inl.sum()), three(dl), int((dl <= 2).sum()), int((dl <= 5).sum()), int((dl <= 10).sum())))
        else: P('THE LIP LOOP OF Y: no row found: NOT READ.')
        P('THE TARGETS NAMED, on the %d rows with no twin:' % len(U))
        for n in ASK:
            if n not in Y['tg']: P('   TARGET %s: not held by Y: NOT READ.' % n); continue
            mv = np.linalg.norm(Y['tg'][n][U], axis=1) * 1000; w = int(mv.argmax())
            s = '   TARGET %s: rows it moves %d of %d; greatest move %.4f mm (row %d)' % (n, int((mv > 5e-4).sum()), len(U), mv[w], U[w])
            if n in X['tg']:
                e = np.linalg.norm(Y['tg'][n][U] - X['tg'][n][nx], axis=1) * 1000; w2 = int(e.argmax())
                s += '; from the move of the nearest row of X: rows that differ %d, greatest %.4f mm (row %d, whose nearest row of X stands %.3f mm off)' % (int((e > 5e-4).sum()), e[w2], U[w2], dn[w2])
            if Z is not None and len(Z['pos']) == len(Y['pos']) and n in Z['tg']:
                ez = np.linalg.norm(Z['tg'][n] - Y['tg'][n], axis=1) * 1000; allz = skin[ez[skin] > 5e-4]
                s += '; Z from Y in this target: on these rows %d differ, greatest %.4f mm; of all skin %d rows differ, %d of them among these' % (int((ez[U] > 5e-4).sum()), float(ez[U].max()), len(allz), int(np.isin(allz, U).sum()))
            P(s + '.')
        mvd = sorted([(float(np.linalg.norm(t[U], axis=1).max() * 1000), n) for n, t in Y['tg'].items()], reverse=True)
        P('OVER ALL %d TARGETS OF Y: targets that move some row with no twin: %d. The greatest: %s.' % (len(mvd), sum(1 for m, _ in mvd if m > 5e-4), '; '.join('%s %.3f mm' % (n, m) for m, n in mvd[:10])))
        if Z is not None:
            if len(Z['pos']) != len(Y['pos']): P('Z holds another count of rows: NOT READ.')
            else:
                dz = np.linalg.norm(Z['pos'][U] - Y['pos'][U], axis=1) * 1000
                P('Z FROM Y AT REST on these rows: rows that differ (over 0.0005 mm) %d; greatest %.4f mm. Z\'s _PART on these rows: %s.' % (int((dz > 5e-4).sum()), float(dz.max()),
                    ', '.join('part %d: %d' % (k, int((Z['prt'][U] == k).sum())) for k in sorted(set(Z['prt'][U].tolist()))) if Z['prt'] is not None else 'none held'))
P('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
P('Read by file only. Nothing started, nothing drawn, no file changed, nothing deleted. It names no value and calls nothing MET.')
open(full, 'w').write('\n'.join(out) + '\n')
for s in out[:LIM]: print(s[:640])
print('(%d lines left out of %d; limit %d; the whole print in %s)' % (max(0, len(out) - LIM), len(out), LIM, full))
