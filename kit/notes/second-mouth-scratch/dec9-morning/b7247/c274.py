# c274.py <limit> <label> <film glb> <report json> [<other glb> ...]
# By file, read only. The kept film file's head: its point count, its last six points, and for each the other points of the
# same draw that stand at its x and y (within 0.001 mm) with how far behind in z. Then every point of the draw that has such
# a twin 0.5 to 5 mm before it. Then the report's edgeBack entry. For each other glb given: its draws' point counts and, if a
# draw holds rows 14101 to 14106, where those rows stand beside the film file's twins.
# Nothing is written but the print. No file is changed. Nothing deleted. It calls nothing MET.
import sys, json, struct, hashlib
import numpy as np

LIM = int(sys.argv[1]); LAB = sys.argv[2]; GLB = sys.argv[3]; REP = sys.argv[4]; OTHERS = sys.argv[5:]
out = []
def P(s): out.append(s)

def load(path):
    b = open(path, 'rb').read()
    sha = hashlib.sha256(b).hexdigest()[:12]
    assert b[:4] == b'glTF', 'not a glb'
    off = 12; js = None; bn = None
    while off < len(b):
        ln, ty = struct.unpack_from('<II', b, off); off += 8
        ch = b[off:off + ln]; off += ln
        if ty == 0x4E4F534A: js = json.loads(ch.decode('utf8'))
        elif ty == 0x004E4942 and bn is None: bn = ch
    return js, bn, sha, len(b)

CT = {5120: ('b', 1), 5121: ('B', 1), 5122: ('h', 2), 5123: ('H', 2), 5125: ('I', 4), 5126: ('f', 4)}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}

def acc(js, bn, i):
    a = js['accessors'][i]
    if 'bufferView' not in a: return None
    bv = js['bufferViews'][a['bufferView']]
    if bv.get('extensions'): return None
    f, sz = CT[a['componentType']]; n = NC[a['type']]; cnt = a['count']
    base = bv.get('byteOffset', 0) + a.get('byteOffset', 0); stride = bv.get('byteStride') or sz * n
    arr = np.zeros((cnt, n), dtype=np.float64)
    dt = np.dtype('<' + f)
    for k in range(n):
        arr[:, k] = np.ndarray((cnt,), dtype=dt, buffer=bn, offset=base + k * sz, strides=(stride,))
    return arr

def draws(js, bn):
    res = []
    for mi, m in enumerate(js.get('meshes', [])):
        for pi, p in enumerate(m.get('primitives', [])):
            ai = p.get('attributes', {}).get('POSITION')
            if ai is None: continue
            res.append((m.get('name', '?'), mi, pi, ai, js['accessors'][ai]['count'], p))
    return res

js, bn, sha, nb = load(GLB)
P('c274.py: label %s. THE FILM FILE %s: sha256 %s, %d bytes. Read as bytes; not written.' % (LAB, GLB, sha, nb))
ds = draws(js, bn)
P('ITS DRAWS: ' + '; '.join('%s (mesh %d, draw %d): %d points' % (d[0], d[1], d[2], d[4]) for d in ds))
big = max(ds, key=lambda d: d[4])
pos = acc(js, bn, big[3])
N = len(pos)
P('THE HEAD is the draw with the most points: %s, %d points; its last six are rows %d to %d. Units: the file\'s own; mm said as units times 1000.' % (big[0], N, N - 6, N - 1))
q = np.round(pos[:, :2] * 1e6).astype(np.int64)   # x, y to 0.001 mm
key = {}
for i in range(N):
    key.setdefault((int(q[i, 0]), int(q[i, 1])), []).append(i)
last6 = list(range(N - 6, N))
tw_of = {}
for i in last6:
    tw = [j for j in key[(int(q[i, 0]), int(q[i, 1]))] if j != i]
    tw_of[i] = tw
    if tw:
        P('   row %d at x %.3f, y %.3f, z %.3f mm: %d other row(s) at its x and y: %s' % (i, pos[i, 0] * 1000, pos[i, 1] * 1000, pos[i, 2] * 1000, len(tw),
          ', '.join('row %d, z %.3f mm, this row %.3f mm behind it' % (j, pos[j, 2] * 1000, (pos[j, 2] - pos[i, 2]) * 1000) for j in tw[:4])))
    else:
        d2 = ((pos[:, :2] - pos[i, :2]) ** 2).sum(1); d2[i] = 9e9; j = int(d2.argmin())
        P('   row %d at x %.3f, y %.3f, z %.3f mm: NO other row at its x and y; the nearest in x and y is row %d, %.3f mm off, z %.3f mm.' % (i, pos[i, 0] * 1000, pos[i, 1] * 1000, pos[i, 2] * 1000, j, d2[j] ** 0.5 * 1000, pos[j, 2] * 1000))
beh = []
for k_, rows in key.items():
    if len(rows) < 2: continue
    for i in rows:
        for j in rows:
            if i == j: continue
            dz = (pos[j, 2] - pos[i, 2]) * 1000
            if 0.5 <= dz <= 5.0: beh.append((i, j, dz))
beh.sort()
P('EVERY ROW of the head that stands 0.5 to 5 mm behind another row at its x and y: %d: %s' % (len(beh), '; '.join('row %d behind row %d by %.3f mm' % b for b in beh[:14]) + ('' if len(beh) <= 14 else '; and %d more' % (len(beh) - 14))))
same = sum(1 for rows in key.values() if len(rows) > 1 for i in rows if any(abs(pos[i, 2] - pos[j, 2]) < 1e-6 for j in rows if j != i))
P('Rows of the head that share x, y and z with another row (within 0.001 mm): %d.' % same)
rep = json.load(open(REP))
rsha = hashlib.sha256(open(REP, 'rb').read()).hexdigest()[:12]
eb = rep.get('edgeBack')
P('THE REPORT %s (sha256 %s): edgeBack %s' % (REP, rsha, json.dumps(eb)))
bits = []
for k_, v in rep.items():
    if isinstance(v, (int, float, str)) and len(str(v)) < 90: bits.append('%s %s' % (k_, v))
    elif isinstance(v, dict):
        for k2, v2 in v.items():
            if isinstance(v2, (int, float)) and ('oint' in k2 or 'row' in k2 or 'riangle' in k2): bits.append('%s.%s %s' % (k_, k2, v2))
P('THE REPORT\'S plain entries and counts: ' + '; '.join(bits[:40]) + ('' if len(bits) <= 40 else '; and %d more' % (len(bits) - 40)))
want = []
if isinstance(eb, list):
    for e in eb: want += list(e.get('points', []))
P('THE REPORT\'S edgeBack points: %s. The film file\'s head has %d points, so rows of that number %s in it.' % (want, N, 'stand' if want and max(want) < N else 'do not stand'))
if want and max(want) < N:
    for w in want:
        P('   the film file\'s own row %d: x %.3f, y %.3f, z %.3f mm.' % (w, pos[w, 0] * 1000, pos[w, 1] * 1000, pos[w, 2] * 1000))
for og in OTHERS:
    try:
        j2, b2, s2, n2 = load(og)
    except Exception as e:
        P('OTHER FILE %s: not read (%s).' % (og, e)); continue
    d2s = draws(j2, b2)
    P('OTHER FILE %s: sha256 %s, %d bytes. Its draws: %s' % (og, s2, n2, '; '.join('%s: %d points' % (d[0], d[4]) for d in d2s)))
    for d in d2s:
        if want and d[4] > max(want):
            p2 = acc(j2, b2, d[3])
            if p2 is None: P('   draw %s: its points are packed; not read.' % d[0]); continue
            for w, i in zip(want, last6):
                tw = tw_of.get(i) or []
                t = tw[0] if tw else None
                P('   %s row %d: x %.3f, y %.3f, z %.3f mm. The film file\'s row %d: x %.3f, y %.3f, z %.3f mm%s.' % (d[0], w, p2[w, 0] * 1000, p2[w, 1] * 1000, p2[w, 2] * 1000, i, pos[i, 0] * 1000, pos[i, 1] * 1000, pos[i, 2] * 1000,
                  '' if t is None else '; its twin row %d: z %.3f mm; off this row by %.3f, %.3f, %.3f mm' % (t, pos[t, 2] * 1000, (pos[t, 0] - p2[w, 0]) * 1000, (pos[t, 1] - p2[w, 1]) * 1000, (pos[t, 2] - p2[w, 2]) * 1000)))
            # the same six as a set, in any order
            hit = 0
            for w in want:
                dd = np.abs(pos[[tw_of[i][0] for i in last6 if tw_of.get(i)]] - p2[w]).max(1) if any(tw_of.get(i) for i in last6) else np.array([9.0])
                if dd.min() < 2e-6: hit += 1
            P('   of the report\'s %d rows in %s, %d stand where a twin of the film file\'s last six stands (within 0.002 mm), in any order.' % (len(want), d[0], hit))
            hit6 = sum(1 for w in want if np.abs(pos[last6] - p2[w]).max(1).min() < 2e-6)
            inorder = sum(1 for w, i in zip(want, last6) if np.abs(pos[i] - p2[w]).max() < 2e-6)
            P('   of the report\'s %d rows in %s, %d stand where one of the film file\'s last six itself stands (within 0.002 mm), in any order; %d in the same order.' % (len(want), d[0], hit6, inorder))
            P('   %s has %d points; rows %d to %d are %s its last six.' % (d[0], d[4], min(want), max(want), 'ALSO' if max(want) == d[4] - 1 and len(want) == 6 else 'NOT'))
P('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
P('Read by file only. Nothing started, nothing drawn, no file changed, nothing deleted. It names no value and calls nothing MET.')
full = '/tmp/l99/c274py.%s.full.txt' % LAB
open(full, 'w').write('\n'.join(out) + '\n')
for s in out[:LIM]: print(s[:1400])
print('(%d lines left out of %d; limit %d; the whole print in %s)' % (max(0, len(out) - LIM), len(out), LIM, full))
