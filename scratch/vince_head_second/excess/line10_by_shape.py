#!/usr/bin/env python3
"""line10_by_shape.py <tier> -- run in the head's tree. A READ BY FILES ALONE of line 10 of the standing list (the laugh's opening
from the front at 0.04 and 0.076 of its width from his left corner, lead's B1804 (2)), for the lead's B5851 (5): which shape's
weight sets the two numbers, as counts. No make, no draw, no file written, NO BAR. The row's own picture is carried as in
line10_columns_read.py (the laugh at jawOpen 0.50 from the front, 0.2 mm a cell, the opening = the largest patch of cells that show
the skin behind the lips, a tooth, the gums, the tongue or the hollow). The port is checked against the row's own printed numbers.
Then the test's own weights (LAUGH_AT_JAW_050 in tests/faces.head.vince.test.ts; no weight of src/faces is read or changed) are
taken one at a time: each shape LEFT OUT, each Left-and-Right pair LEFT OUT, and each shape or pair at HALF and at ONE AND A HALF
times its weight: the opening's width and its height at 0.04 and 0.076, with the top and the bottom of each column in mm, so it is
seen which rim a shape moves there. The row's band is printed beside: 0.045 to 0.085 at 0.04, 0.092 to 0.132 at 0.076.
"""
import sys, json, re, struct
sys.dont_write_bytecode = True; sys.path.insert(0, 'pipeline/heads/vince/tripo')
import numpy as np, mouth_read as mr
from scipy import ndimage
tier = sys.argv[1]; f = 'public/assets/men/vince-head.%s.glb' % tier
b = open(f, 'rb').read(); jl = struct.unpack_from('<I', b, 12)[0]; j = json.loads(b[20:20 + jl])
ex = [n for n in j['nodes'] if n.get('name') == 'head'][0]['extras']; num = ex['partNumbers']
src = open('tests/faces.head.vince.test.ts').read()
LAUGH = {k: float(v) for k, v in re.findall(r'(\w+): ([0-9.]+),', re.search(r'const LAUGH_AT_JAW_050[^{]*\{(.*?)\};', src, re.S).group(1))}
g = mr.load(f); h = g['head']; P0 = np.asarray(h['P'], np.float32); T = np.asarray(h['T']).reshape(-1, 3); part = np.asarray(h['part']); n = len(P0)
D = {k: np.asarray(g['acc'](tg['POSITION']), np.float32) for k, tg in zip(h['names'], h['targets'])}
behind = np.zeros(n, bool); behind[ex['skinBehindTheLips']] = True
skinT = T[(part[T] == num['skin']).all(1)]
onRim = np.zeros(n, bool)
for c in skinT:
    if behind[c].any(): onRim[c[~behind[c]]] = True
rim = np.nonzero(onRim)[0]
CELL = 0.0002
inside = {num[k] for k in ('teeth_upper', 'teeth_lower', 'tongue', 'gums', 'mouth_interior')}

def read(weights):
    P = P0.copy()
    for k in h['names']:
        w = weights.get(k, 0)
        if w: P = (P + D[k] * np.float32(w)).astype(np.float32)
    P = P.astype(np.float64)
    x0, x1, y0, y1 = P[rim, 0].min() - 0.012, P[rim, 0].max() + 0.012, P[rim, 1].min() - 0.012, P[rim, 1].max() + 0.012
    w = int((x1 - x0) / CELL); hh = int((y1 - y0) / CELL)
    X = (P[:, 0] - x0) / CELL; Y = (y1 - P[:, 1]) / CELL; Z = P[:, 2]
    depth = np.full((hh, w), -1e9); shows = np.zeros((hh, w), np.uint8)
    for a, bb, c in T:
        if not all(-5 < X[i] < w + 5 and -5 < Y[i] < hh + 5 for i in (a, bb, c)): continue
        if part[a] == num['skin']: kind = 2 if (behind[a] or behind[bb] or behind[c]) else 1
        else: kind = 2 if part[a] in inside else 3
        cx0 = max(int(np.floor(min(X[a], X[bb], X[c]))), 0); cx1 = min(int(np.ceil(max(X[a], X[bb], X[c]))), w - 1)
        cy0 = max(int(np.floor(min(Y[a], Y[bb], Y[c]))), 0); cy1 = min(int(np.ceil(max(Y[a], Y[bb], Y[c]))), hh - 1)
        if cx1 < cx0 or cy1 < cy0: continue
        den = (Y[bb] - Y[c]) * (X[a] - X[c]) + (X[c] - X[bb]) * (Y[a] - Y[c])
        if abs(den) < 1e-12: continue
        px, py = np.meshgrid(np.arange(cx0, cx1 + 1) + 0.5, np.arange(cy0, cy1 + 1) + 0.5)
        la = ((Y[bb] - Y[c]) * (px - X[c]) + (X[c] - X[bb]) * (py - Y[c])) / den; lb = ((Y[c] - Y[a]) * (px - X[c]) + (X[a] - X[c]) * (py - Y[c])) / den; lc = 1 - la - lb
        z = la * Z[a] + lb * Z[bb] + lc * Z[c]; ok = (la >= 0) & (lb >= 0) & (lc >= 0) & (z > depth[cy0:cy1 + 1, cx0:cx1 + 1])
        depth[cy0:cy1 + 1, cx0:cx1 + 1][ok] = z[ok]; shows[cy0:cy1 + 1, cx0:cx1 + 1][ok] = kind
    lab, cnt = ndimage.label(shows == 2, structure=[[0, 1, 0], [1, 1, 1], [0, 1, 0]])
    sizes = np.bincount(lab.ravel()); sizes[0] = 0; best = int(sizes.argmax()); patch = lab == best
    cols = np.nonzero(patch.any(0))[0]; left = int(cols.min()); right = int(cols.max()) + 1; wide = right - left
    out = [round(wide * CELL * 1000, 1)]
    for share in (0.04, 0.076):
        gx = int(right - share * wide) - 1; col = patch[:, gx]; ys = np.nonzero(col)[0]
        out += [round(col.sum() / wide * 1000) / 1000, round(float(col.sum()) * CELL * 1000, 1), round((y1 - (ys.min() + 0.5) * CELL) * 1000, 1), round((y1 - (ys.max() + 0.5) * CELL) * 1000, 1), round((x0 + (gx + 0.5) * CELL) * 1000, 1)]
    return out

def line(label, r, base=None):
    d = '' if base is None else '   against the whole laugh: %+.3f and %+.3f' % (r[1] - base[1], r[6] - base[6])
    inb = '%s %s' % ('in' if 0.045 <= r[1] <= 0.085 else 'out', 'in' if 0.092 <= r[6] <= 0.132 else 'out')
    print('     %-34s | %5.1f mm | %.3f (%4.1f mm, y %6.1f to %6.1f, x %5.1f) | %.3f (%4.1f mm, y %6.1f to %6.1f, x %5.1f) | band: %s%s' % ((label, r[0]) + tuple(r[1:6]) + tuple(r[6:11]) + (inb, d)))

full = read(LAUGH)
row = {'film': (121.8, 0.105, 0.143), 'rough': (119.8, 0.112, 0.152)}[tier]; got = (full[0], full[1], full[6])
print('%s (%s): the laugh at jawOpen 0.50, the test\'s own weights: %s' % (tier, f, ', '.join('%s %.2f' % kv for kv in LAUGH.items())))
print("  THE PORT AGAINST THE ROW'S OWN PRINT (wide, at 0.04, at 0.076): the row %s, this tool %s: %s" % (row, got, 'EQUAL' if got == row else 'NOT EQUAL'))
print('  columns: shape(s) | the opening\'s width | at 0.04: share (height, top y to bottom y, the column\'s x) | at 0.076: the same | in the band 0.045 to 0.085 and 0.092 to 0.132')
line('THE WHOLE LAUGH', full)
pairs = {}
for k in LAUGH: pairs.setdefault(k.replace('Left', '').replace('Right', ''), []).append(k)
print('  LEFT OUT, one at a time:')
for k in LAUGH: line('without ' + k, read({q: w for q, w in LAUGH.items() if q != k}), full)
for p, ks in pairs.items():
    if len(ks) == 2: line('without %s (both)' % p, read({q: w for q, w in LAUGH.items() if q not in ks}), full)
print('  AT HALF and at ONE AND A HALF TIMES its weight, the others as they are:')
for p, ks in pairs.items():
    for m in (0.5, 1.5):
        line('%s%s x %.1f' % (p, ' (both)' if len(ks) == 2 else '', m), read({q: (w * m if q in ks else w) for q, w in LAUGH.items()}), full)
