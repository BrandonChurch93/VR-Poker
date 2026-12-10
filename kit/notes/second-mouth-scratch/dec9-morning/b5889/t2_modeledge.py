# B5929 (6), beside t2_edge.py: the same rule on the teeth's model itself (pipeline/mouth/built/piece.<tier>.npz, part 1 = the upper row), before any fit, level from its front along its own z.
# usage: python3 -B t2_modeledge.py <piece.npz> <columns>
import sys, numpy as np
z = np.load(sys.argv[1]); N = int(sys.argv[2]); P = z['v'].astype(float); T = z['f'][(z['part'][z['f']] == 1).all(1)]; used = np.unique(T)
x0, x1 = P[used, 0].min(), P[used, 0].max(); px = (x1 - x0) / N; low = np.full(N, np.inf)
for a, c in np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]):
    k = max(2, int(np.linalg.norm(P[a] - P[c]) / 0.02) + 1); s = np.linspace(0, 1, k)[:, None]; Q = P[a] * (1 - s) + P[c] * s
    col = np.clip(((Q[:, 0] - x0) / px).astype(int), 0, N - 1); np.minimum.at(low, col, Q[:, 1])
q = np.round((low - low.min()) / px).astype(int); runs = []; i = 0
while i < N:
    j = i
    while j + 1 < N and q[j + 1] == q[i]: j += 1
    runs.append((i, j, q[i])); i = j + 1
lows = [(a, c, h) for k, (a, c, h) in enumerate(runs) if 0 < k < len(runs) - 1 and runs[k - 1][2] > h and runs[k + 1][2] > h]
print('%s: part 1, %d points, %d triangles, x %.2f to %.2f in the model\'s own mm, %d columns of %.3f' % (sys.argv[1].split('/')[-1], len(used), len(T), x0, x1, N, px))
print('   low points along the lower edge: %d (%s); the longest level run %d columns (from column %d); the lowest y by column, in the model\'s mm, min %.3f max %.3f' % (len(lows), '; '.join('%d-%d at %d' % l for l in lows), *max((c - a + 1, a) for a, c, h in runs), low.min(), low.max()))
m = (low[N // 2 - 20:N // 2 + 20]); print('   the middle 40 columns: the lowest y spans %.3f mm of the model\'s (a notch between two front teeth would show here)' % (m.max() - m.min()))
