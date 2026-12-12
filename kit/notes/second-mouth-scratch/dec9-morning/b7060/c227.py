# c227.py <print limit> <label>  -- B7060 (1) and (2), by file, no page start: the 445 rows of mouthSmileLeft's stored NORMAL
# in the kept trial file (/tmp/l11/s6650.film.glb, opened for reading only), with my kept answer <label>.trial.json beside.
#  A. where the rows' points lie at rest, by the side of the head's middle (x 0 of the head's frame; x over 0 is his left,
#     the picture's right), by _PART.
#  B. whether any stands where the picture's LEFT patch draws: (i) by the loop's 80 points, whose px at the hold my answer
#     keeps: those in the left patch that are rows; (ii) an ESTIMATE for the other points: px fitted straight from rest x, y
#     on the loop's 80 points (it does not know the shapes' moves; its miss on the loop is printed).
#  C. the 65 rows on the mouth's piece: are they the last points of the draw (the loop's copies); does each share its rest
#     place with a skin point; is its step the step of that skin point.
#  D. which points the shape MOVES (its stored POSITION), by _PART, and how many of them have a NORMAL row.
#  E. triangles with a corner among the 65: of the piece alone, or with a skin point.
#  F. the trial's record: its words on the shapes' normals, the corner band and the one light.
# It is a read. It writes its print alone. No test, no bar, no list changes. It names no value and calls nothing MET.
import json, sys, struct, hashlib
lim = int(sys.argv[1]); label = sys.argv[2]; D = '/tmp/l99'
TR = '/tmp/l11/s6650.film.glb'; REC = '/tmp/l11/s6650.film.json'; SHAPE = 'mouthSmileLeft'
out = []; P = out.append
raw = open(TR, 'rb').read(); sha = hashlib.sha256(raw).hexdigest()
jl = struct.unpack('<I', raw[12:16])[0]; J = json.loads(raw[20:20 + jl]); B0 = 20 + jl + 8
CS = {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4}; FM = {5120: 'b', 5121: 'B', 5122: 'h', 5123: 'H', 5125: 'I', 5126: 'f'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def view(bvi, off, ct, ncomp, count):
    bv = J['bufferViews'][bvi]; el = CS[ct] * ncomp; st = bv.get('byteStride', el); s = B0 + bv.get('byteOffset', 0) + off
    return [struct.unpack_from('<%d%s' % (ncomp, FM[ct]), raw, s + i * st) for i in range(count)]
def plain(ai):
    a = J['accessors'][ai]; return view(a['bufferView'], a.get('byteOffset', 0), a['componentType'], NC[a['type']], a['count'])
def steps(ai):
    """the rows of a shape's accessor that are not nought: {point: (x, y, z)}"""
    a = J['accessors'][ai]; res = {}
    if 'bufferView' in a:
        for i, v in enumerate(plain(ai)):
            if any(v): res[i] = v
    if 'sparse' in a:
        sp = a['sparse']; cnt = sp['count']
        ix = [v[0] for v in view(sp['indices']['bufferView'], sp['indices'].get('byteOffset', 0), sp['indices']['componentType'], 1, cnt)]
        vl = view(sp['values']['bufferView'], sp['values'].get('byteOffset', 0), a['componentType'], 3, cnt)
        for i, v in zip(ix, vl): res[i] = v
    return res
ln = lambda v: (v[0] ** 2 + v[1] ** 2 + v[2] ** 2) ** 0.5
nd = [q for q in J['nodes'] if q.get('name') == 'head' and 'mesh' in q][0]; mesh = J['meshes'][nd['mesh']]; pp = mesh['primitives'][0]
names = mesh.get('extras', {}).get('targetNames', []); k = names.index(SHAPE)
pos = plain(pp['attributes']['POSITION']); part = [int(round(v[0])) for v in plain(pp['attributes']['_PART'])]; N = len(pos)
tri = [v[0] for v in plain(pp['indices'])]
rowsN = steps(pp['targets'][k]['NORMAL']); rowsP = steps(pp['targets'][k]['POSITION'])
P('c227.py: the trial %s, sha256 %s, read only. The head\'s draw: %d points, %d triangles. %s is shape %d: NORMAL rows %d (not nought %d), POSITION rows not nought %d.' % (
    TR, sha[:8], N, len(tri) // 3, SHAPE, k, len(rowsN), sum(1 for v in rowsN.values() if any(v)), sum(1 for v in rowsP.values() if any(v))))
P('A. WHERE THE NORMAL ROWS\' POINTS LIE AT REST, by the side of the head\'s middle (x 0; x over 0 is his left, the picture\'s right), in mm:')
for p_ in sorted(set(part[i] for i in rowsN)):
    xs = [pos[i][0] * 1000 for i in rowsN if part[i] == p_]
    lft = [i for i in rowsN if part[i] == p_ and pos[i][0] < -1e-6]
    P('   _PART %d: %d rows; x over 0: %d; at 0: %d; x under 0 (his right, the picture\'s left): %d; x from %.1f to %.1f; the step\'s length on the rows under 0: %s' % (
        p_, len(xs), sum(1 for x in xs if x > 1e-3), sum(1 for x in xs if abs(x) <= 1e-3), sum(1 for x in xs if x < -1e-3), min(xs), max(xs),
        ('%.3f to %.3f, mean %.3f' % (min(ln(rowsN[i]) for i in lft), max(ln(rowsN[i]) for i in lft), sum(ln(rowsN[i]) for i in lft) / len(lft))) if lft else 'none there'))
far = sorted((pos[i][0] * 1000 for i in rowsN))
P('   all rows: under -30 mm: %d; -30 to -15: %d; -15 to 0: %d; 0 to 15: %d; 15 to 30: %d; over 30: %d' % (
    sum(1 for x in far if x < -30), sum(1 for x in far if -30 <= x < -15), sum(1 for x in far if -15 <= x < 0), sum(1 for x in far if 0 <= x < 15), sum(1 for x in far if 15 <= x < 30), sum(1 for x in far if x >= 30)))
# B
h = json.load(open('%s/%s.trial.json' % (D, label)))['hold']; loop = h['c218']['loop']; pa = h['c218']['patches']
rect = lambda n: (pa[n]['X0'], pa[n]['X1'], pa[n]['Y0'], pa[n]['Y1'])
inr = lambda x, y, r: r[0] <= x <= r[1] and r[2] <= y <= r[3]
dx = max(abs(pos[int(q[0])][0] - q[3]) for q in loop); dy = max(abs(pos[int(q[0])][1] - q[4]) for q in loop)
P('B. THE PICTURE\'S LEFT PATCH (px x %d to %d, y %d to %d). The loop\'s %d points in my answer: their rest x, y against the file\'s: greatest difference %.6f and %.6f m.' % (rect(1) + (len(loop), dx, dy)))
for n, nm_ in ((1, 'left'), (0, 'right')):
    inp = [q for q in loop if inr(q[1], q[2], rect(n))]; rw = [q for q in inp if int(q[0]) in rowsN]
    P('   (i) the loop\'s skin points whose px at the hold stand in the %s patch: %d; of them with a NORMAL row: %d%s' % (nm_, len(inp), len(rw),
        ('; their px x from %.0f to %.0f; the step\'s length %.3f to %.3f' % (min(q[1] for q in rw), max(q[1] for q in rw), min(ln(rowsN[int(q[0])]) for q in rw), max(ln(rowsN[int(q[0])]) for q in rw))) if rw else ''))
try:
    import numpy as np
    Aq = np.array([[q[3], q[4], 1.0] for q in loop]); bx = np.array([q[1] for q in loop]); by = np.array([q[2] for q in loop])
    cx_, _, _, _ = np.linalg.lstsq(Aq, bx, rcond=None); cy_, _, _, _ = np.linalg.lstsq(Aq, by, rcond=None)
    rx = float(np.sqrt(np.mean((Aq @ cx_ - bx) ** 2))); ry = float(np.sqrt(np.mean((Aq @ cy_ - by) ** 2)))
    mx = float(np.max(np.abs(Aq @ cx_ - bx))); my = float(np.max(np.abs(Aq @ cy_ - by)))
    est = {i: (cx_[0] * pos[i][0] + cx_[1] * pos[i][1] + cx_[2], cy_[0] * pos[i][0] + cy_[1] * pos[i][1] + cy_[2]) for i in rowsN}
    P('   (ii) AN ESTIMATE: px fitted straight from rest x, y on the loop\'s points; its miss on them: x %.1f px (greatest %.1f), y %.1f px (greatest %.1f); %.2f px to a mm across.' % (rx, mx, ry, my, abs(cx_[0]) / 1000))
    for n, nm_ in ((1, 'left'), (0, 'right')):
        ins = [i for i in est if inr(est[i][0], est[i][1], rect(n))]
        P('      rows whose point the estimate puts in the %s patch: %d (skin %d, the piece %d)%s' % (nm_, len(ins), sum(1 for i in ins if part[i] == 0), sum(1 for i in ins if part[i] > 0),
            ('; px x from %.0f to %.0f; the step\'s length %.3f to %.3f, mean %.3f' % (min(est[i][0] for i in ins), max(est[i][0] for i in ins), min(ln(rowsN[i]) for i in ins), max(ln(rowsN[i]) for i in ins), sum(ln(rowsN[i]) for i in ins) / len(ins))) if ins else ''))
    P('      the estimate\'s px x over all rows: from %.0f to %.0f (the corner columns are 762 and 912)' % (min(v[0] for v in est.values()), max(v[0] for v in est.values())))
except Exception as e:
    P('   (ii) the estimate: NOT READ (%s)' % str(e)[:120])
# C
pc = [i for i in rowsN if part[i] > 0]; skin_at = {}
for i in range(N):
    if part[i] == 0: skin_at.setdefault(pos[i], []).append(i)
tw = {i: skin_at.get(pos[i], []) for i in pc}
same = 0; twrow = 0; worst = 0.0
for i in pc:
    c = [j for j in tw[i] if j in rowsN]
    if c:
        twrow += 1; d = min(max(abs(rowsN[i][t] - rowsN[j][t]) for t in range(3)) for j in c); worst = max(worst, d)
        if d < 1e-6: same += 1
allp = [i for i in range(N) if part[i] > 0]; lastskin = max(i for i in range(N) if part[i] == 0)
P('C. THE %d ROWS ON THE PIECE: their points\' numbers run %d to %d (the draw\'s last skin point is %d; its last point %d). Sharing their rest place with a skin point: %d; that skin point has a row too: %d; the step the same as the skin point\'s: %d (greatest difference %.6f).' % (
    len(pc), min(pc), max(pc), lastskin, N - 1, sum(1 for i in pc if tw[i]), twrow, same, worst))
P('   points of the piece that share their rest place with a skin point, in all: %d of %d; of the piece\'s other points with a NORMAL row: %d' % (
    sum(1 for i in allp if pos[i] in skin_at), len(allp), sum(1 for i in pc if not tw[i])))
# D
P('D. THE POINTS THE SHAPE MOVES (stored POSITION not nought), by _PART, and those of them with a NORMAL row:')
for p_ in sorted(set(part)):
    mv = [i for i in rowsP if part[i] == p_ and any(rowsP[i])]
    P('   _PART %d: moved %d of %d points; of the moved, with a NORMAL row %d; with a NORMAL row and not moved %d' % (p_, len(mv), sum(1 for q in part if q == p_), sum(1 for i in mv if i in rowsN), sum(1 for i in rowsN if part[i] == p_ and i not in rowsP)))
# E
pcs = set(pc); T = [tri[i:i + 3] for i in range(0, len(tri), 3)]; tt = [t for t in T if any(v in pcs for v in t)]
P('E. TRIANGLES with a corner among the %d: %d; all three corners of the piece: %d; with a skin corner: %d. Triangles of the piece in all: %d; of them with a skin corner: %d' % (
    len(pc), len(tt), sum(1 for t in tt if all(part[v] > 0 for v in t)), sum(1 for t in tt if any(part[v] == 0 for v in t)),
    sum(1 for t in T if any(part[v] > 0 for v in t)), sum(1 for t in T if any(part[v] > 0 for v in t) and any(part[v] == 0 for v in t))))
# F
try:
    R = json.load(open(REC))
    def find(o, key, pre=''):
        if isinstance(o, dict):
            for kk, v in o.items():
                if kk == key: yield pre + kk, v
                else:
                    for r in find(v, key, pre + kk + '.'): yield r
    P('F. THE TRIAL\'S RECORD %s:' % REC)
    for key in ('shapesNormalsKept', 'cornerBand', 'oneLight', 'tool', 'toolSha256', 'fitSha256'):
        for pth, v in list(find(R, key))[:3]: P('   %s: %s' % (pth, json.dumps(v)[:330]))
except Exception as e:
    P('F. the record: NOT READ (%s)' % str(e)[:120])
P('The trial file after the read: sha256 %s' % hashlib.sha256(open(TR, 'rb').read()).hexdigest()[:8])
P('Read only. Nothing started. Nothing deleted. No test, no bar, no list changes. It names no value for any file and calls nothing MET.')
P('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;')
P('   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
open('%s/c227py.%s.full.txt' % (D, label), 'w').write('\n'.join(out) + '\n')
for l in out[:lim]: print(l[:330])
print('(%d lines left out of %d; limit %d)' % (max(0, len(out) - lim), len(out), lim))
