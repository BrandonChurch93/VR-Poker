#!/usr/bin/env python3
"""own_peak_fold_sums.py <tier> <jaw050_rows_faces.py> <line10_seat_faces.py> <line10_rim_more.py> <line10_rim_sum.py> <line10_rims.py> <weights.jsonl of a draw> <the game tree's src/faces/names.ts>
Run in the head's tree. B5881 (5)(d): WORDS AND SUMS, NO MAKE, no draw, no file written, NO BAR of its own. The least change that
holds the fold behind the lower lip (the bar of the row at line 405: 0 points over 0.5 mm over the lip's rim within 36 mm of the
middle) at THE PAGE'S OWN PEAK of the laugh (C6.21 as read back from the page in the named weights.jsonl), told two ways:
 (ii) IN THE LAUGH'S MIX: one weight of the peak moved at a time, the head as placed;
 (i)  IN THE HEAD'S OWN SHAPES: the mix as it is; each fold point that stands over is lowered at the peak until it stands 0.45 mm
      over the rim, and the sum says what that is in a shape's own move (the lowering divided by the shape's weight at the peak).
Each line carries: the row at 405 (jaw050_rows_faces.py row405, the row's own code), line 10's helper from the front and from the
seat (line10_seat_faces.py read), and the toothpick (jaw050_rows_faces.py row585: each triangle read at 66 places, NOT the row's
own measure; the head test's own row read -2.56 mm film and -2.92 mm rough at the page's peak where this measure says -2.50 and
-2.78). Both tools are carried by running them. The base lines are printed first, to lay beside the earlier prints."""
import sys, io, json, re, contextlib
sys.dont_write_bytecode = True
import numpy as np
tier = sys.argv[1]; a = sys.argv
def carry(path, argv):
    ns = {'__name__': 'carried'}; old = sys.argv; sys.argv = argv
    with contextlib.redirect_stdout(io.StringIO()) as o: exec(compile(open(path).read(), path, 'exec'), ns)
    sys.argv = old; return ns, o.getvalue()
A, oa = carry(a[2], ['x', tier, a[4], a[5], a[6], a[7], a[8]]); B, ob = carry(a[3], ['x', tier, a[5], a[6], a[7]])
print(oa.splitlines()[0])
for ns in (A, B): ns['D'] = dict(ns['D']); ns['names'] = list(ns['names']) + ['_fix']; ns['D']['_fix'] = np.zeros_like(ns['P0'], dtype=np.float32)
row405, row585, poseA, LAUGH, page, fold, ra, rb = (A[k] for k in 'row405 row585 pose LAUGH page fold ra rb'.split()); read = B['read']; D = A['D']
MOUTH = ('jaw', 'mouth', 'cheek', 'nose', '_fix'); cap = {'film': (0.155, 0.205), 'rough': (0.158, 0.21)}[tier]
def line(face):
    r = row405(face); m = re.search(r'^(\d+) points.*; (\d+) stand over 0.5 mm over the rim, the highest ([-0-9.]+) mm', r); pts, over, high = int(m.group(1)), int(m.group(2)), float(m.group(3))
    t = re.search(r'stands ([-0-9.]+) mm clear .* at ([0-9.]+) mm along', row585(face)); fb = {k: v for k, v in face.items() if k.startswith(MOUTH)}
    f = [float(v) for v in re.search(r': ([0-9.]+) at 0.04, ([0-9.]+) at 0.076', read(fb, 'front')).groups()]; s = [float(v) for v in re.search(r': ([0-9.]+) at 0.04, ([0-9.]+) at 0.076', read(fb, 'seat')).groups()]
    inb = abs(f[0] - 0.065) <= 0.02 and abs(f[1] - 0.112) <= 0.02; und = s[0] <= cap[0] and s[1] <= cap[1]
    return over, 'fold %3d of %3d over, highest %5.2f mm | line 10 front %.3f %.3f %s | seat %.3f %.3f %s | toothpick %+.2f mm at %4.1f mm' % (over, pts, high, f[0], f[1], 'IN BAND    ' if inb else 'OUT OF BAND', s[0], s[1], 'AT OR UNDER' if und else 'OVER CAP   ', float(t.group(1)), float(t.group(2)))
print("  line 10's bands from the front: 0.045 to 0.085 at 0.04 and 0.092 to 0.132 at 0.076; the seat's caps on this tier: %.3f and %.3f. The toothpick's bar: no more than 0.50 clear, no more than 0.30 in." % cap)
print('BASE')
print('  the row\'s face (LAUGH_AT_JAW_050: %s)' % ', '.join('%s %.4g' % kv for kv in LAUGH.items() if kv[1])); print('     ' + line(LAUGH)[1])
print('  the page\'s own peak (C6.21: %s)' % ', '.join('%s %.4g' % kv for kv in page.items() if kv[0].startswith(MOUTH))); print('     ' + line(page)[1])
def moved(nm, w):
    f = dict(page); ks = [k for k in (nm, nm + 'Left', nm + 'Right') if k in D]
    for k in ks: f[k] = w
    return f
pk = lambda nm: page.get(nm, page.get(nm + 'Left', 0))
print('\nWHICH SHAPE OF THE PEAK CARRIES IT: the page\'s own peak with one shape (both sides) taken away')
for nm in ('jawOpen', 'mouthSmile', 'mouthStretch', 'mouthLowerDown', 'mouthUpperUp', 'cheekSquint', 'noseSneer'):
    print('  without %-15s (%.2f -> 0): %s' % (nm, pk(nm), line(moved(nm, 0))[1]))
print('\n(ii) IN THE LAUGH\'S MIX: one weight of the page\'s own peak moved, the head as placed. The first value with 0 over is marked <==')
grids = [('mouthLowerDown', [round(0.20 + 0.02 * i, 2) for i in range(21)]), ('mouthStretch', [round(0.45 - 0.05 * i, 2) for i in range(10)]), ('jawOpen', [round(0.36 + 0.02 * i, 2) for i in range(8)]), ('mouthSmile', [round(1.0 - 0.1 * i, 1) for i in range(6)]), ('mouthUpperUp', [0.14, 0.0, 0.30])]
for nm, vals in grids:
    hit = False
    for w in vals:
        over, txt = line(moved(nm, w)); mark = ''
        if over == 0 and not hit: hit = True; mark = '  <=='
        print('  %-14s %.2f (peak %.2f): %s%s' % (nm, w, pk(nm), txt, mark))
    if not hit: print('  %-14s: no value of this grid gives 0 over' % nm)
print('\n(i) IN THE HEAD\'S OWN SHAPES: the mix as it is')
def stands(face):
    Q = poseA(face); xa, xb, ya, yb = Q[ra, 0], Q[rb, 0], Q[ra, 1], Q[rb, 1]; out = {}
    for i in np.nonzero(fold & (np.abs(Q[:, 0]) < 0.036))[0]:
        x = Q[i, 0]; ok = (x >= np.minimum(xa, xb) - 5e-5) & (x <= np.maximum(xa, xb) + 5e-5)
        if not ok.any(): continue
        u = np.where(np.abs(xb - xa) < 1e-12, 0, np.clip((x - xa) / np.where(np.abs(xb - xa) < 1e-12, 1, xb - xa), 0, 1)); out[int(i)] = Q[i, 1] - (ya + u * (yb - ya))[ok].max()
    return out, Q
st, Q = stands(page); ov = [i for i, s in st.items() if s > 0.0005]; low = np.array([st[i] - 0.00045 for i in ov]) * 1000
print('  at the page\'s own peak %d points stand over 0.5 mm (this tool\'s own count, to lay beside the row\'s); to stand 0.45 mm over the rim they are lowered %.2f mm at the least, %.2f mm in the mean, %.2f mm at the most; %d on his left (x > 0), %d on his right' % (len(ov), low.min(), low.mean(), low.max(), sum(Q[i, 0] > 0 for i in ov), sum(Q[i, 0] <= 0 for i in ov)))
rimpts = np.unique(np.concatenate([ra, rb])); near = rimpts[(np.abs(Q[rimpts, 0]) >= np.abs(Q[ov, 0]).min() - 0.002) & (np.abs(Q[rimpts, 0]) <= np.abs(Q[ov, 0]).max() + 0.002)]
print('  what each shape of the peak does there, weight x the shape\'s own move up (+) or down (-), mm: the mean over those %d fold points | over the %d rim points at the same distances from the middle | fold less rim' % (len(ov), len(near)))
for k in [k for k in page if k in D and k.startswith(('jaw', 'mouth', 'cheek', 'nose')) and page[k]]:
    fy = page[k] * D[k][ov, 1].astype(np.float64).mean() * 1000; ry = page[k] * D[k][near, 1].astype(np.float64).mean() * 1000
    print('    %-20s %.2f: %+6.2f | %+6.2f | %+6.2f' % (k, page[k], fy, ry, fy - ry))
fix = np.zeros_like(A['P0'], dtype=np.float32); fix[ov, 1] = -(low / 1000).astype(np.float32)
for ns in (A, B): ns['D']['_fix'] = fix
f = dict(page); f['_fix'] = 1.0
print('  THE PAGE\'S OWN PEAK with those %d points lowered: %s' % (len(ov), line(f)[1]))
print('  the same lowering written into one shape\'s own move (lowering / the shape\'s weight at the peak), and where else that shape is read:')
for nm, note in (('mouthStretch', 'not in the row\'s face (jawOpen 0.50): the rows at 405, 585, 865 and 873 read as now'), ('mouthSmile', 'in the row\'s face at 1: the rows at jawOpen 0.50 are read again below'), ('jawOpen', 'in every open mouth; at the row\'s face 0.50/0.36 of the lowering'), ('mouthLowerDown', 'in the row\'s face at 0.5: 2.5 times the lowering there')):
    w = pk(nm); print('    %-15s weight %.2f: the points\' own move down grows by %.2f mm in the mean, %.2f mm at the most; %s' % (nm, w, low.mean() / w, low.max() / w, note))
for nm in ('mouthSmile', 'jawOpen', 'mouthLowerDown'):
    k = LAUGH.get(nm, LAUGH.get(nm + 'Left', 0)) / pk(nm); g = dict(LAUGH); g['_fix'] = k
    print('  THE ROW\'S FACE (jawOpen 0.50) if the lowering is carried in %s (x %.2f there): %s' % (nm, k, line(g)[1]))
