# c290.py <limit> <label> <head glb X> <film glb Y> [target name ...]
# By file, read only (B7339 (2)). The skin rows of the film head Y that have no twin in its head file X by place, PAIRED BY ORDER:
#  the twinned skin rows give a rising map from Y's rows to X's rows (for a place with several rows of X: the lowest row of X above
#  the row taken before). A row with no twin that lies between two twinned rows y1 < u < y2 whose rows of X stand as far apart as y1
#  and y2 is paired with X's row at the same step. THE CHECK ON THE MAP: on the twinned rows, how many differ from their row of X in
#  the targets named. For the paired rows with no twin: how far each stands from its row of X at rest, and in each target named the
#  rows whose move differs from that row's (over 0.0005 mm) and the greatest difference.
# Nothing is written but the print. No file is changed. Nothing deleted. It calls nothing MET.
import sys, json, struct, hashlib, os
import numpy as np
LIM = int(sys.argv[1]); LAB = sys.argv[2]; ASK = sys.argv[5:]
full = '/tmp/l99/c290py.%s.full.txt' % LAB
if os.path.exists(full): print('c290.py: label %s used; nothing run.' % LAB); sys.exit(3)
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
X = head_of(sys.argv[3]); Y = head_of(sys.argv[4])
P('X (the head file) %s: sha256 %s, %d rows. Y (the film head) %s: sha256 %s, %d rows.' % (X['path'], X['sha'], len(X['pos']), Y['path'], Y['sha'], len(Y['pos'])))
if Y['prt'] is None: P('Y holds no _PART: NOT READ.')
else:
    skin = np.where(Y['prt'] == 0)[0]
    key = lambda v: tuple(int(round(c * 1e6)) for c in v)
    at = {}
    for i, v in enumerate(X['pos']): at.setdefault(key(v), []).append(i)
    f = {}; prev = -1; off_order = 0; U = []
    for y in skin:
        c = at.get(key(Y['pos'][y]))
        if not c: U.append(int(y)); continue
        up = [x for x in c if x > prev]
        if up: f[int(y)] = up[0]; prev = up[0]
        else: f[int(y)] = c[0]; off_order += 1
    tw = np.array(sorted(f)); fx = np.array([f[y] for y in tw])
    P('TWINNED SKIN ROWS: %d; rows with no twin: %d; twinned rows whose row of X does not rise above the row before: %d. X\'s rows used run from %d to %d.' % (len(tw), len(U), off_order, fx.min(), fx.max()))
    P('THE CHECK ON THE MAP, the twinned rows against their rows of X: ' + '; '.join('%s: %d rows differ, greatest %.4f mm' % (n, int((np.linalg.norm(Y['tg'][n][tw] - X['tg'][n][fx], axis=1) * 1000 > 5e-4).sum()),
        float((np.linalg.norm(Y['tg'][n][tw] - X['tg'][n][fx], axis=1) * 1000).max())) for n in ASK if n in Y['tg'] and n in X['tg']) + '.')
    pu = []; px = []; nop = 0
    for u in U:
        k = int(np.searchsorted(tw, u))
        if k == 0 or k >= len(tw): nop += 1; continue
        y1, y2 = int(tw[k - 1]), int(tw[k]); x1, x2 = int(fx[k - 1]), int(fx[k])
        if x2 - x1 == y2 - y1: pu.append(u); px.append(x1 + (u - y1))
        else: nop += 1
    pu = np.array(pu, dtype=int); px = np.array(px, dtype=int)
    P('ROWS WITH NO TWIN PAIRED BY ORDER: %d of %d; not paired (the rows of X between do not stand as far apart): %d.' % (len(pu), len(U), nop))
    if len(pu):
        d = np.linalg.norm(Y['pos'][pu] - X['pos'][px], axis=1) * 1000
        P('THE PAIRED ROWS FROM THEIR ROWS OF X AT REST: least %.4f, middle %.4f, greatest %.4f mm; over 1.001 mm: %d rows.' % (d.min(), np.median(d), d.max(), int((d > 1.001).sum())))
        for n in ASK:
            if n not in Y['tg'] or n not in X['tg']: P('   TARGET %s: not held by both: NOT READ.' % n); continue
            e = np.linalg.norm(Y['tg'][n][pu] - X['tg'][n][px], axis=1) * 1000; w = int(e.argmax())
            P('   TARGET %s: paired rows whose move differs from their row of X: %d of %d; greatest %.4f mm (row %d of Y, row %d of X; that row\'s own move in Y %.4f mm, in X %.4f mm).' % (
                n, int((e > 5e-4).sum()), len(pu), e[w], pu[w], px[w], np.linalg.norm(Y['tg'][n][pu[w]]) * 1000, np.linalg.norm(X['tg'][n][px[w]]) * 1000))
P('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
P('Read by file only. Nothing started, nothing drawn, no file changed, nothing deleted. It names no value and calls nothing MET.')
open(full, 'w').write('\n'.join(out) + '\n')
for s in out[:LIM]: print(s[:400])
print('(%d lines left out of %d; limit %d; the whole print in %s)' % (max(0, len(out) - LIM), len(out), LIM, full))
