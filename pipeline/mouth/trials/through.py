# through.py <glb> [face json]: the count of tests/faces.head.vince.test.ts (`through`) read again outside the test, for the rest face unless a face is given:
# hard points (upper teeth 1, lower teeth 2, tongue 3; one of each place) from which the straight ray along +z and one of the two tilted rays cross the soft
# surface (triangles whose first corner is skin 0 or the mouth's lining 5) an odd number of times, with the lower teeth pushed down by 0, 6, 10, 15, 20 mm.
# Also: how far under the lower teeth the nearest soft surface lies straight down (the floor of the mouth under each lower tooth's point).
import sys, json, numpy as np
sys.path.insert(0, 'pipeline/mouth'); import glbio
g, b = glbio.load(sys.argv[1]); d = glbio.read_draw(g, b, 'head'); A = d['attrs']; P0 = A['POSITION'].astype(float).copy(); F = d['idx']
part = np.round(A['_PART'][:, 0]).astype(int)
if len(sys.argv) > 2:
    face = json.loads(sys.argv[2])
    for k, v in face.items(): P0 += v * d['targets'][d['names'].index(k)]
soft = F[np.isin(part[F[:, 0]], (0, 5))]
hard = np.nonzero(np.isin(part, (1, 2, 3)))[0]
_, first = np.unique(np.c_[part[hard], P0[hard]], axis=0, return_index=True); hard = hard[np.sort(first)]
def odd(P, pts, dx, dy, axis=2):
    out = np.zeros(len(pts), int)
    if axis == 2: S = np.c_[P[:, 0] - dx * P[:, 2], P[:, 1] - dy * P[:, 2]]; Z = P[:, 2]; sgn = 1
    else: S = np.c_[P[:, 0], P[:, 2]]; Z = -P[:, 1]; sgn = 1          # straight down
    a, b_, c = S[soft[:, 0]], S[soft[:, 1]], S[soft[:, 2]]; area = (b_[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (c[:, 0] - a[:, 0]) * (b_[:, 1] - a[:, 1]); ok = area != 0
    near = np.full(len(pts), np.inf)
    for j, i in enumerate(pts):
        p = S[i]
        w0 = ((b_[:, 0] - p[0]) * (c[:, 1] - p[1]) - (c[:, 0] - p[0]) * (b_[:, 1] - p[1])) / np.where(ok, area, 1)
        w1 = ((c[:, 0] - p[0]) * (a[:, 1] - p[1]) - (a[:, 0] - p[0]) * (c[:, 1] - p[1])) / np.where(ok, area, 1); w2 = 1 - w0 - w1
        m = ok & (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
        z = w0[m] * Z[soft[m, 0]] + w1[m] * Z[soft[m, 1]] + w2[m] * Z[soft[m, 2]]
        hit = z > Z[i]; out[j] = hit.sum() % 2
        if hit.any(): near[j] = (z[hit] - Z[i]).min()
    return out, near
low = hard[part[hard] == 2]
_, fl = odd(P0, low, 0, 0, axis=1)
print(sys.argv[1], 'hard points', len(hard), 'lower teeth', len(low))
print('  straight down from the lower teeth to the nearest soft surface: least %.1f mm, median %.1f mm, most %.1f mm; none under %d' % (fl[np.isfinite(fl)].min() * 1000, np.median(fl[np.isfinite(fl)]) * 1000, fl[np.isfinite(fl)].max() * 1000, int((~np.isfinite(fl)).sum())))
print('  lowest lower-tooth point y %.1f mm; soft surface lowest y within the teeth\'s x and z box %.1f mm' % (P0[low, 1].min() * 1000, P0[np.unique(soft)][(lambda Q: (Q[:, 0] > P0[low, 0].min()) & (Q[:, 0] < P0[low, 0].max()) & (Q[:, 2] > P0[low, 2].min()) & (Q[:, 2] < P0[low, 2].max()))(P0[np.unique(soft)]), 1].min() * 1000))
for push in (0, 6, 10, 15, 20):
    P = P0.copy(); P[low, 1] -= push / 1000
    side = np.where(P[hard, 0] >= 0, 1, -1)
    st, _ = odd(P, hard, 0, 0); n = 0; who = []
    for s in (1, -1):
        idx = np.nonzero(side == s)[0]
        o1, _ = odd(P, hard[idx], 0.05 * s, 0.07); o2, _ = odd(P, hard[idx], -0.05 * s, -0.07)
        t = (st[idx] == 1) & (o1 + o2 >= 1); n += int(t.sum()); who += hard[idx][t].tolist()
    print('  lower teeth pushed %2d mm down: straight ray odd %d, counted through %d%s' % (push, int(st.sum()), n, (' points ' + str([(i, int(part[i]), [round(float(x) * 1000, 1) for x in P[i]]) for i in who[:6]])) if 0 < n <= 6 else ''))
