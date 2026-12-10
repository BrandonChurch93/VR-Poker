#!/usr/bin/env python3
"""line10_columns_read.py <tier> -- run in the head's tree. A READ BY FILES ALONE of line 10 (the laugh's opening from the front near his
left corner, lead's B1804 (2)): no make, no draw, no file written. The row's own picture (tests/faces.head.vince.test.ts,
openingNearHisLeftCorner("front"): the laugh at jawOpen 0.50, drawn flat from the front, 0.2 mm a cell, the nearest surface a cell,
the opening = the largest patch, joined by sides, of cells that show the skin behind the lips, a tooth, the gums, the tongue or the
hollow) is carried here line for line, and the columns the row reads (0.04 and 0.076 of the width from his left corner; 0.15 and
the middle beside them) are taken apart: how many of the column's cells of the opening are of which part, and where the opening's
top and bottom stand. NO BAR: a count. The port is checked against the row's own printed numbers (wide, at 0.04, at 0.076).
"""
import sys, json, re, struct
sys.dont_write_bytecode = True; sys.path.insert(0, 'pipeline/heads/vince/tripo')
import numpy as np, mouth_read as mr
tier = sys.argv[1]; f = 'public/assets/men/vince-head.%s.glb' % tier
b = open(f, 'rb').read(); jl = struct.unpack_from('<I', b, 12)[0]; j = json.loads(b[20:20 + jl])
ex = [n for n in j['nodes'] if n.get('name') == 'head'][0]['extras']; num = ex['partNumbers']
src = open('tests/faces.head.vince.test.ts').read()
LAUGH = {k: float(v) for k, v in re.findall(r'(\w+): ([0-9.]+),', re.search(r'const LAUGH_AT_JAW_050[^{]*\{(.*?)\};', src, re.S).group(1))}
g = mr.load(f); h = g['head']; P0 = np.asarray(h['P'], np.float32); T = np.asarray(h['T']).reshape(-1, 3); part = np.asarray(h['part']); n = len(P0)
P = P0.copy()
for k, tg in zip(h['names'], h['targets']):
    w = LAUGH.get(k, 0)
    if w: P = (P + np.asarray(g['acc'](tg['POSITION']), np.float32) * np.float32(w)).astype(np.float32)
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
depth = np.full((hh, w), -1e9); shows = np.zeros((hh, w), np.uint8); what = np.full((hh, w), -1, np.int16)  # what: part number; 100 = the skin behind the lips; 200 = showing skin
inside = {num[k] for k in ('teeth_upper', 'teeth_lower', 'tongue', 'gums', 'mouth_interior')}
for a, bb, c in T:
    if not all(-5 < X[i] < w + 5 and -5 < Y[i] < hh + 5 for i in (a, bb, c)): continue
    if part[a] == num['skin']:
        kind = 2 if (behind[a] or behind[bb] or behind[c]) else 1; wh = 100 if kind == 2 else 200
    else:
        kind = 2 if part[a] in inside else 3; wh = int(part[a])
    cx0 = max(int(np.floor(min(X[a], X[bb], X[c]))), 0); cx1 = min(int(np.ceil(max(X[a], X[bb], X[c]))), w - 1)
    cy0 = max(int(np.floor(min(Y[a], Y[bb], Y[c]))), 0); cy1 = min(int(np.ceil(max(Y[a], Y[bb], Y[c]))), hh - 1)
    if cx1 < cx0 or cy1 < cy0: continue
    den = (Y[bb] - Y[c]) * (X[a] - X[c]) + (X[c] - X[bb]) * (Y[a] - Y[c])
    if abs(den) < 1e-12: continue
    px, py = np.meshgrid(np.arange(cx0, cx1 + 1) + 0.5, np.arange(cy0, cy1 + 1) + 0.5)
    la = ((Y[bb] - Y[c]) * (px - X[c]) + (X[c] - X[bb]) * (py - Y[c])) / den; lb = ((Y[c] - Y[a]) * (px - X[c]) + (X[a] - X[c]) * (py - Y[c])) / den; lc = 1 - la - lb
    z = la * Z[a] + lb * Z[bb] + lc * Z[c]; ok = (la >= 0) & (lb >= 0) & (lc >= 0) & (z > depth[cy0:cy1 + 1, cx0:cx1 + 1])
    depth[cy0:cy1 + 1, cx0:cx1 + 1][ok] = z[ok]; shows[cy0:cy1 + 1, cx0:cx1 + 1][ok] = kind; what[cy0:cy1 + 1, cx0:cx1 + 1][ok] = wh
from scipy import ndimage
lab, cnt = ndimage.label(shows == 2, structure=[[0, 1, 0], [1, 1, 1], [0, 1, 0]])
sizes = np.bincount(lab.ravel()); sizes[0] = 0; best = int(sizes.argmax()); patch = lab == best
cols = np.nonzero(patch.any(0))[0]; left = int(cols.min()); right = int(cols.max()) + 1; wide = right - left
name = {v: k for k, v in num.items()}; name[100] = 'the skin behind the lips'; name[200] = 'showing skin'; name[-1] = 'nothing'
print('%s (%s, blob as placed): the picture %d by %d cells of 0.2 mm; patches of inside cells %d; the opening %d cells, %d cells wide = %.1f mm' % (tier, f, w, hh, cnt, int(sizes[best]), wide, wide * CELL * 1000))
row = {'film': (121.8, 0.105, 0.143), 'rough': (119.8, 0.112, 0.152)}[tier]
def at(share):
    gx = int(right - share * wide) - 1; col = patch[:, gx]; return gx, col, round(col.sum() / wide * 1000) / 1000
got = (round(wide * CELL * 1000, 1), at(0.04)[2], at(0.076)[2]); print('  THE PORT AGAINST THE ROW\'S OWN PRINT (wide, at 0.04, at 0.076): the row %s, this tool %s: %s' % (row, got, 'EQUAL' if got == row else 'NOT EQUAL'))
for share, band in ((0.04, (0.045, 0.085)), (0.076, (0.092, 0.132)), (0.15, None), (0.5, None)):
    gx, col, val = at(share); ys = np.nonzero(col)[0]; top, bot = int(ys.min()), int(ys.max())
    runs = int((np.diff(np.concatenate([[0], col.astype(int), [0]])) == 1).sum())
    kinds = {}
    for y in ys: kinds[name[int(what[y, gx])]] = kinds.get(name[int(what[y, gx])], 0) + 1
    yU = lambda gy: (y1 - (gy + 0.5) * CELL) * 1000
    above = name[int(what[top - 1, gx])] if top > 0 else 'edge'; below = name[int(what[bot + 1, gx])] if bot < hh - 1 else 'edge'
    # the column whole, top to bottom, as runs of parts
    seq = []; 
    for y in range(max(top - 15, 0), min(bot + 16, hh)):
        k = name[int(what[y, gx])] + ('' if col[y] or shows[y, gx] != 2 else ' (inside, not of the opening)')
        if seq and seq[-1][0] == k: seq[-1][1] += 1
        else: seq.append([k, 1])
    print('  at %.3f of the width from his left corner (column %d, x %.2f mm): %d cells of the opening = %.3f (%.1f mm) in %d run(s); top at y %.2f mm, bottom at y %.2f mm; above it: %s; below it: %s' % (share, gx, (x0 + (gx + 0.5) * CELL) * 1000, int(col.sum()), val, col.sum() * CELL * 1000, runs, yU(top), yU(bot), above, below))
    print('     the opening\'s cells by part: %s' % ', '.join('%s %d (%.1f mm)' % (k, v, v * 0.2) for k, v in sorted(kinds.items(), key=lambda kv: -kv[1])))
    print('     the column from 3 mm over the top to 3 mm under the bottom, top to bottom: %s' % ' | '.join('%s %d' % (k, v) for k, v in seq))
    if band: print('     the row asks %.3f to %.3f: %d to %d cells (%.1f to %.1f mm); this column is over by %d cells (%.1f mm)' % (band[0], band[1], int(np.ceil((band[0] - 0.0005) * wide)), int(np.floor((band[1] + 0.0005) * wide)), band[0] * wide * 0.2, band[1] * wide * 0.2, int(col.sum()) - int(np.floor((band[1] + 0.0005) * wide)), (col.sum() - np.floor((band[1] + 0.0005) * wide)) * 0.2))
