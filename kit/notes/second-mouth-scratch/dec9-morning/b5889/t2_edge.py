# B5929 (6), rough page rows 9 and 10, a read by files, no bar, no light, no lip hiding the row: the lower edge of the upper teeth's draw at the laugh's peak,
# level from the front along the head file's z. The page counts on a drawn still from an eye; this is the draw's own outline, so its counts are near the page's and not the page's.
# usage: python3 -B t2_edge.py <dir of glbio.py> <head.glb> <fit.json> <columns the page gives the row>
# Rule (mine): the row's width is cut into that many columns; in each the lowest y of the draw is taken (every triangle's sides, sampled each 0.02 mm) and put in whole px of a column's width.
# A low point: a run of columns at one height with a higher column at each side. A step: the px between two neighbouring columns. Inside the row: the outermost 8 in 100 of the columns at each end left out.
import sys, json, numpy as np; sys.path.insert(0, sys.argv[1]); import glbio
g, b = glbio.load(sys.argv[2]); U = glbio.read_draw(g, b, 'teeth_upper'); w = json.load(open(sys.argv[3]))['faces']['laugh']; N = int(sys.argv[4])
P = U['attrs']['POSITION'].astype(float) * 1000
for n, t in zip(U['names'], U['targets']):
    if n in w: P = P + w[n] * t.reshape(-1, 3) * 1000
x0, x1 = P[:, 0].min(), P[:, 0].max(); px = (x1 - x0) / N; low = np.full(N, np.inf)
T = U['idx']
for a, c in np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]):
    k = max(2, int(np.linalg.norm(P[a] - P[c]) / 0.02) + 1); s = np.linspace(0, 1, k)[:, None]; Q = P[a] * (1 - s) + P[c] * s
    col = np.clip(((Q[:, 0] - x0) / px).astype(int), 0, N - 1); np.minimum.at(low, col, Q[:, 1])
q = np.round((low - low.min()) / px).astype(int)   # px above the row's lowest point
runs = []; i = 0
while i < N:
    j = i
    while j + 1 < N and q[j + 1] == q[i]: j += 1
    runs.append((i, j, q[i])); i = j + 1
lows = [(a, c, h) for k, (a, c, h) in enumerate(runs) if 0 < k < len(runs) - 1 and runs[k - 1][2] > h and runs[k + 1][2] > h]
cut = int(round(0.08 * N)); st = np.abs(np.diff(q)); ins = [(a, c, h) for a, c, h in lows if a >= cut and c <= N - 1 - cut]
print('%s: the upper teeth\'s draw at the laugh\'s peak, %d points, %d triangles, x %.2f to %.2f mm, %d columns of %.3f mm' % (sys.argv[2].split('/')[-1], len(P), len(T), x0, x1, N, px))
print('   low points along the whole lower edge: %d (columns from-to, px over the lowest: %s)' % (len(lows), '; '.join('%d-%d at %d' % l for l in lows)))
print('   the longest level run: %d columns (from column %d)' % max((c - a + 1, a) for a, c, h in runs))
print('   inside the row (columns %d to %d): low points of 4 columns or fewer: %d (%s); steps of 3 px or more: %d; the largest step of the whole edge %d px' % (cut, N - 1 - cut, sum(1 for a, c, h in ins if c - a + 1 <= 4), '; '.join('%d-%d' % (a, c) for a, c, h in ins if c - a + 1 <= 4), (st[cut:N - 1 - cut] >= 3).sum(), st.max()))
print('   the edge, px over the lowest, column by column: ' + ' '.join(str(v) for v in q))
