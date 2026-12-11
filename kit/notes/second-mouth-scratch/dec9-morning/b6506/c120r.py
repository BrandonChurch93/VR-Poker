#!/usr/bin/env python3
# c120r.py <film glb> <page_c120.film.log> <page_c115.film.log> <print limit>  -- B6506 (1): the score of my lay by the probe.
# Reads the probe's lines out of the draw's log (eye, draws, points) and the film FILE. Makes my lay anew: the file's
# points, the shapes laid on by sum with the weights the page printed, through the page's printed matrixWorld of the
# draw and the printed eye (projectionMatrix x inverse of the camera's matrixWorld), to px on a still of 1600 x 900.
# SCORE 1: against the page's own px of the 24 points: within 1 px on every point, or the miss printed.
# SCORE 2 (the eye's side, against a kept picture and not against the probe): the lay's teeth_upper triangles, by
# their lowest px in each column, against the outline's column ends in my kept log of c115 (first still's outline).
# Also the rows of the run: failed and passed by the log's own marks. Writes no file. Print limit as an argument.
import sys, re, json, struct
import numpy as np
GLB, LOG, LOG115 = sys.argv[1:4]; LIM = int(sys.argv[4]) if len(sys.argv) > 4 else 40
lines = []
def out(s): lines.append(s)
def done():
    out('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.')
    for s in lines[:LIM]: print(s[:1300] + (' ...[%d letters left out]' % (len(s) - 1300) if len(s) > 1300 else ''))
    print('(%d lines left out of %d; limit %d)' % (max(0, len(lines) - LIM), len(lines), LIM)); sys.exit(0)
log = open(LOG, errors='replace').read().split('\n')
pr = [s.split('] film probe ', 1)[1] for s in log if 'SCRATCH c120] film probe ' in s]
seen = set(); pr = [s for s in pr if not (s in seen or seen.add(s))]
marks = [s for s in log if re.search(r'^\s*(✓|×)\s+browser', s)]; tests = [s.strip() for s in log if re.match(r'^\s*Tests\s', s)]
out('THE RUN (forecast: 8 failed, 8 passed; reds by place 1, 5, 7, 8, 9, 12, 13, 15): "%s"; rows read %d; red by place %s; lines saying "timed out" %d; probe lines in the log %d' % (tests[0] if tests else 'no Tests line', len(marks), [k + 1 for k, s in enumerate(marks) if '×' in s], sum(1 for s in log if 'timed out' in s.lower()), len(pr)))
for s in pr:
    if s.startswith('the probe failed') or s.startswith('lines left out'): out('the probe says: %s' % s[:300])
eye = [s for s in pr if s.startswith('eye: ')]
if not eye: out('no eye line of the probe in the log; no score'); done()
e = eye[0]; nums = lambda t: [float(q) for q in t.strip().split(' ')]
PJ = np.array(nums(e.split('projectionMatrix ')[1].split(';')[0])).reshape(4, 4).T; CW = np.array(nums(e.split('matrixWorld ')[1])).reshape(4, 4).T
out('THE EYE: %s' % e.split('; projectionMatrix')[0][:400])
draws = []
for s in pr:
    if not s.startswith('draw: '): continue
    f = s[6:].split('; '); d = dict(name=f[0], under=f[1][6:], points=int(f[2].split(' ')[1]), bones=int(f[3].split(' ')[1]), rel=f[4].split(' ')[1], shapes=int(f[5].split(' ')[1]))
    w = s.split('weights not 0: ')[1].split('; matrixWorld')[0]; d['w'] = {k.split('=')[0]: float(k.split('=')[1]) for k in w.split(',') if '=' in k}
    d['M'] = np.array(nums(s.split('matrixWorld ')[1])).reshape(4, 4).T; draws.append(d)
out('THE DRAWS under the mount: %s' % '; '.join('%s under %s, %d points, bones %d, relative %s, shapes %d, weights not 0: %d' % (d['name'], d['under'], d['points'], d['bones'], d['rel'], d['shapes'], len(d['w'])) for d in draws))
page = []
for s in pr:
    if s.startswith('points: '):
        for tok in s[8:].split(' '):
            k, v = tok.split(':'); nm, i = k.rsplit(',', 1); page.append((nm, int(i), None if v == 'none' else [float(q) for q in v.split(',')]))
raw = open(GLB, 'rb').read(); jl = struct.unpack('<I', raw[12:16])[0]; J = json.loads(raw[20:20 + jl]); BIN = raw[20 + jl + 8:]
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
def acc(i):
    a = J['accessors'][i]; dt = np.dtype(CT[a['componentType']]); n = NC[a['type']]
    if 'bufferView' not in a:
        arr = np.zeros((a['count'], n)); sp = a.get('sparse')
        if sp:
            bi = J['bufferViews'][sp['indices']['bufferView']]; ii = np.frombuffer(BIN, dtype=CT[sp['indices']['componentType']], count=sp['count'], offset=bi.get('byteOffset', 0) + sp['indices'].get('byteOffset', 0)).astype(int)
            bw = J['bufferViews'][sp['values']['bufferView']]; arr[ii] = np.frombuffer(BIN, dtype=dt, count=sp['count'] * n, offset=bw.get('byteOffset', 0) + sp['values'].get('byteOffset', 0)).reshape(sp['count'], n)
        return arr
    bv = J['bufferViews'][a['bufferView']]; off = bv.get('byteOffset', 0) + a.get('byteOffset', 0); st = bv.get('byteStride', 0) or dt.itemsize * n
    if st == dt.itemsize * n: arr = np.frombuffer(BIN, dtype=dt, count=a['count'] * n, offset=off).reshape(a['count'], n)
    else: arr = np.stack([np.frombuffer(BIN, dtype=dt, count=n, offset=off + k * st) for k in range(a['count'])])
    arr = arr.astype(np.float64)
    if a.get('normalized'): arr = np.maximum(arr / {5120: 127.0, 5121: 255.0, 5122: 32767.0, 5123: 65535.0}[a['componentType']], -1.0)
    return arr
def filedraw(d):
    # the file's part for a draw of the page: the node of the draw's own name, else the k-th part of the node it hangs under
    for nm, k in ((d['name'], 0), (d['under'], [q['name'] for q in draws if q['under'] == d['under']].index(d['name']))):
        nn = [nd for nd in J['nodes'] if nd.get('name') == nm and 'mesh' in nd]
        if nn and k < len(J['meshes'][nn[0]['mesh']]['primitives']): return J['meshes'][nn[0]['mesh']], J['meshes'][nn[0]['mesh']]['primitives'][k]
    return None, None
def lay(d):
    mesh, p = filedraw(d)
    if p is None: return None, None, 'no part in the file'
    P = acc(p['attributes']['POSITION']).copy(); names = mesh.get('extras', {}).get('targetNames', []); used = 0; lost = []
    for k, t in enumerate(p.get('targets', [])):
        nm = names[k] if k < len(names) else str(k)
        if nm in d['w'] and 'POSITION' in t: P += d['w'][nm] * acc(t['POSITION']); used += 1
    lost = [k for k in d['w'] if k not in names]
    V = PJ @ np.linalg.inv(CW) @ d['M'] @ np.concatenate([P, np.ones((len(P), 1))], 1).T
    px = np.stack([(V[0] / V[3] + 1) * 800, (1 - V[1] / V[3]) * 450], 1)
    tri = acc(p['indices']).astype(int).reshape(-1, 3) if 'indices' in p else None
    return px, tri, 'file points %d against the page\'s %d; shapes laid on %d of the page\'s %d not 0%s' % (len(P), d['points'], used, len(d['w']), ('; NOT IN THE FILE by name: %s' % lost[:6]) if lost else '')
L = {}
for d in draws:
    px, tri, said = lay(d); L[d['name']] = (px, tri); out('THE LAY of %s: %s' % (d['name'], said))
miss = []; rowsaid = []
for nm, i, v in page:
    d = next((q for q in draws if q['name'] == nm), None) or next((q for q in draws if q['under'] == nm), None)
    if v is None or d is None or L[d['name']][0] is None or i >= len(L[d['name']][0]): rowsaid.append('%s %d: no px' % (nm, i)); miss.append(float('nan')); continue
    q = L[d['name']][0][i]; m = float(np.hypot(q[0] - v[0], q[1] - v[1])); miss.append(m)
    rowsaid.append('%s %d: page %.2f, %.2f; lay %.2f, %.2f; miss %.3f%s' % (nm, i, v[0], v[1], q[0], q[1], m, '' if (0 <= v[0] < 1600 and 0 <= v[1] < 900) else ' (off the still)'))
ma = np.array(miss)
if len(ma):
    ok = int(np.sum(ma <= 1.0)); out('SCORE 1, the lay against the page\'s own px: %d points; within 1 px: %d; no px: %d; the miss: mean %.4f, most %.4f px. %s' % (len(ma), ok, int(np.isnan(ma).sum()), float(np.nanmean(ma)), float(np.nanmax(ma)), 'WITHIN 1 px ON EVERY POINT' if ok == len(ma) else 'NOT within 1 px on every point'))
    for k in range(0, len(rowsaid), 4): out('   ' + ' | '.join(rowsaid[k:k + 4]))
else: out('SCORE 1: no points line of the probe in the log')
# SCORE 2: the eye's side against the kept outline
ol = {}
for s in open(LOG115, errors='replace').read().split('\n'):
    if 'c115 px: ' not in s: continue
    for tok in s.split('c115 px: ')[1].split(' '):
        q = re.match(r'^(-?\d+),(\d+):', tok)
        if q: x, y = int(q.group(1)), int(q.group(2)); ol.setdefault(x, []).append(y)
td = next((d for d in draws if d['name'] == 'teeth_upper'), None) or next((d for d in draws if d['under'] == 'teeth_upper'), None)
if not ol or td is None or L[td['name']][1] is None: out('SCORE 2: not made (outline px %d, a teeth_upper draw %s)' % (len(ol), td is not None)); done()
px, tri = L[td['name']]; low = {}; hi = {}
for a, b, c in tri:
    T3 = px[[a, b, c]]; xa, xb = T3[:, 0].min(), T3[:, 0].max()
    for col in range(int(np.ceil(xa - 0.5)), int(np.floor(xb - 0.5)) + 1):
        xc = col + 0.5; ys = []
        for u, v in ((0, 1), (1, 2), (2, 0)):
            x1, y1 = T3[u]; x2, y2 = T3[v]
            if (x1 - xc) * (x2 - xc) <= 0 and x1 != x2: ys.append(y1 + (y2 - y1) * (xc - x1) / (x2 - x1))
        if len(ys) >= 2: low[col] = max(low.get(col, -1e9), max(ys)); hi[col] = min(hi.get(col, 1e9), min(ys))
cols = sorted(ol); n = len(cols); third = cols[n // 3: n - n // 3]
def cmp(cs, what):
    dv = np.array([int(np.floor(low[c + 642] - 0.5)) - max(ol[c]) for c in cs if c + 642 in low])
    if not len(dv): return '%s: no column of the lay' % what
    return '%s: %d columns; the lay\'s lowest px less the outline\'s end: mean %+.2f, middle %+.1f, least %+d, most %+d; within 1 px %d, within 2 px %d' % (what, len(dv), dv.mean(), float(np.median(dv)), dv.min(), dv.max(), int(np.sum(np.abs(dv) <= 1)), int(np.sum(np.abs(dv) <= 2)))
lc = sorted(c - 642 for c in low)
out('SCORE 2, the eye\'s side against the kept outline of c115 (box x %d to %d, %d columns): the lay\'s teeth_upper stands on box x %d to %d. %s. %s' % (cols[0], cols[-1], n, lc[0], lc[-1], cmp(third, 'the middle third'), cmp(cols, 'all columns')))
dt = np.array([int(np.ceil(hi[c + 642] - 0.5)) - min(ol[c]) for c in third if c + 642 in hi])
out('   the tops, the middle third (the lip stands over the row there, so the lay should begin higher): the lay\'s top px less the outline\'s top: mean %+.2f, least %+d, most %+d' % (dt.mean(), dt.min(), dt.max()))
done()
