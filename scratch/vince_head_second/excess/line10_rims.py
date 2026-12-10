#!/usr/bin/env python3
"""line10_rims.py <tier> -- run in the head's tree. A READ BY FILES ALONE of line 10 (the laugh's opening from the front at 0.04 and
0.076 of its width from his left corner), after line10_by_shape.py: WHICH POINTS make the top and the bottom of the opening in
those two columns, and how far each of the test's own weights carries each of them along y. No make, no draw, no file written,
NO BAR. The row's own picture is carried as in line10_columns_read.py, with the number of the triangle each cell shows kept beside.
For each column: the showing-skin triangle just over the opening's top cell and just under its bottom cell (the rims), the
opening's own top and bottom cells' triangles, each with its three points, whether they are named behind the lips, and for each
point its y at rest, its y in the laugh, and the mm of y each shape carries at its weight (LAUGH_AT_JAW_050; no weight of src/faces
is read or changed).
"""
import sys, json, re, struct
sys.dont_write_bytecode = True; sys.path.insert(0, 'pipeline/heads/vince/tripo')
import numpy as np, mouth_read as mr
from scipy import ndimage
tier = sys.argv[1]; f = 'public/assets/men/vince-head.%s.glb' % tier
b = open(f, 'rb').read(); jl = struct.unpack_from('<I', b, 12)[0]; j = json.loads(b[20:20 + jl])
ex = [n for n in j['nodes'] if n.get('name') == 'head'][0]['extras']; num = ex['partNumbers']; name = {v: k for k, v in num.items()}
src = open('tests/faces.head.vince.test.ts').read()
LAUGH = {k: float(v) for k, v in re.findall(r'(\w+): ([0-9.]+),', re.search(r'const LAUGH_AT_JAW_050[^{]*\{(.*?)\};', src, re.S).group(1))}
g = mr.load(f); h = g['head']; P0 = np.asarray(h['P'], np.float32); T = np.asarray(h['T']).reshape(-1, 3); part = np.asarray(h['part']); n = len(P0)
D = {k: np.asarray(g['acc'](tg['POSITION']), np.float32) for k, tg in zip(h['names'], h['targets'])}
P = P0.copy()
for k in h['names']:
    w = LAUGH.get(k, 0)
    if w: P = (P + D[k] * np.float32(w)).astype(np.float32)
P = P.astype(np.float64)
behind = np.zeros(n, bool); behind[ex['skinBehindTheLips']] = True
skinT = T[(part[T] == num['skin']).all(1)]
onRim = np.zeros(n, bool)
for c in skinT:
    if behind[c].any(): onRim[c[~behind[c]]] = True
rim = np.nonzero(onRim)[0]
CELL = 0.0002
x0, x1, y0, y1 = P[rim, 0].min() - 0.012, P[rim, 0].max() + 0.012, P[rim, 1].min() - 0.012, P[rim, 1].max() + 0.012
w = int((x1 - x0) / CELL); hh = int((y1 - y0) / CELL)
X = (P[:, 0] - x0) / CELL; Y = (y1 - P[:, 1]) / CELL; Z = P[:, 2]
depth = np.full((hh, w), -1e9); shows = np.zeros((hh, w), np.uint8); tri = np.full((hh, w), -1, np.int32)
inside = {num[k] for k in ('teeth_upper', 'teeth_lower', 'tongue', 'gums', 'mouth_interior')}
for t, (a, bb, c) in enumerate(T):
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
    depth[cy0:cy1 + 1, cx0:cx1 + 1][ok] = z[ok]; shows[cy0:cy1 + 1, cx0:cx1 + 1][ok] = kind; tri[cy0:cy1 + 1, cx0:cx1 + 1][ok] = t
lab, cnt = ndimage.label(shows == 2, structure=[[0, 1, 0], [1, 1, 1], [0, 1, 0]])
sizes = np.bincount(lab.ravel()); sizes[0] = 0; best = int(sizes.argmax()); patch = lab == best
cols = np.nonzero(patch.any(0))[0]; left = int(cols.min()); right = int(cols.max()) + 1; wide = right - left
row = {'film': (121.8, 0.105, 0.143), 'rough': (119.8, 0.112, 0.152)}[tier]
def at(share):
    gx = int(right - share * wide) - 1; col = patch[:, gx]; return gx, col, round(col.sum() / wide * 1000) / 1000
got = (round(wide * CELL * 1000, 1), at(0.04)[2], at(0.076)[2])
print('%s (%s)' % (tier, f)); print("  THE PORT AGAINST THE ROW'S OWN PRINT (wide, at 0.04, at 0.076): the row %s, this tool %s: %s" % (row, got, 'EQUAL' if got == row else 'NOT EQUAL'))
shapes = [k for k in LAUGH if LAUGH[k]]
def tell(label, gy, gx):
    t = int(tri[gy, gx])
    if t < 0: print('     %s: nothing' % label); return
    c = T[t]; kinds = '+'.join(sorted({name[int(part[i])] for i in c}))
    print('     %s (cell y %.1f mm): triangle %d, %s, points %s, named behind the lips %s' % (label, (y1 - (gy + 0.5) * CELL) * 1000, t, kinds, [int(i) for i in c], [bool(behind[i]) for i in c]))
    for i in c:
        mv = sorted(((float(D[k][i, 1]) * LAUGH[k] * 1000, k) for k in shapes), key=lambda kv: -abs(kv[0]))
        print('        %5d: y at rest %7.1f mm, in the laugh %7.1f mm (x %5.1f); y carried, mm: %s; all others %+.1f' % (int(i), P0[i, 1] * 1000, P[i, 1] * 1000, P[i, 0] * 1000, ', '.join('%s %+.1f' % (k, v) for v, k in mv[:5]), sum(v for v, k in mv[5:])))
for share in (0.04, 0.076):
    gx, col, val = at(share); ys = np.nonzero(col)[0]; top, bot = int(ys.min()), int(ys.max())
    print('  at %.3f of the width (column x %.1f mm): %d cells = %.3f (%.1f mm), top y %.1f mm, bottom y %.1f mm' % (share, (x0 + (gx + 0.5) * CELL) * 1000, int(col.sum()), val, col.sum() * 0.2, (y1 - (top + 0.5) * CELL) * 1000, (y1 - (bot + 0.5) * CELL) * 1000))
    tell('THE UPPER RIM, the cell over the top', top - 1, gx); tell("the opening's top cell", top, gx); tell("the opening's bottom cell", bot, gx); tell('THE LOWER RIM, the cell under the bottom', bot + 1, gx)
