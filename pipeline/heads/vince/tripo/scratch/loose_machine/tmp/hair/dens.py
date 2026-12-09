import sys, json, numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, '/tmp/vh/hair')
import importlib.util
src = open('/tmp/vh/hair/read40.py').read().split("F = load(sys.argv[1])")[0]; exec(src)
R = load(sys.argv[1]); T = R['T']; P = R['P']; UV = R['UV']
a3 = np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1) / 2
e1 = UV[T[:, 1]] - UV[T[:, 0]]; e2 = UV[T[:, 2]] - UV[T[:, 0]]; au = np.abs(e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0]) / 2 * R['img'].shape[0] * R['img'].shape[1]
d = au / np.maximum(a3, 1e-9); part = R['part'][T[:, 0]].round().astype(int); c = P[T].mean(1)
sel = np.zeros(len(T), bool); sel[TR] = True
print('triangles', len(T), 'parts', np.bincount(part), 'density median by part', {int(p): round(float(np.median(d[part == p])), 2) for p in np.unique(part)})
print('the 40: parts', np.bincount(part[sel]), 'density min/median/max', d[sel].min().round(2), np.median(d[sel]).round(2), d[sel].max().round(2), 'centroid x', c[sel, 0].min().round(1), c[sel, 0].max().round(1), 'y', c[sel, 1].min().round(1), c[sel, 1].max().round(1), 'z', c[sel, 2].min().round(1), c[sel, 2].max().round(1), 'area', a3[sel].sum().round(1))
for th in (0.3, 0.5, 0.7, 0.9):
    m = (d < th) & np.isin(part, (0, 6)) & (au > 0); print('density under', th, ':', int(m.sum()), 'triangles of skin and hair,', a3[m].sum().round(1), 'mm2; of the 40:', int((m & sel).sum()), '; others by part', np.bincount(part[m & ~sel], minlength=8)[[0, 6]], 'others z min', (c[m & ~sel, 2].min().round(1) if (m & ~sel).any() else None), 'no room (0 texels):', int(((au == 0) & np.isin(part, (0, 6))).sum()))
big = np.argsort(-a3 * (d < 0.9) * np.isin(part, (0, 6)) * (au > 0) * ~sel)[:12]
print('largest others under 0.9:', [(int(i), round(float(a3[i]), 1), round(float(d[i]), 2), [round(float(v), 0) for v in c[i]]) for i in big])
