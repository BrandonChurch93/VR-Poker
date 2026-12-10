# NOT A READING. Run once on the base (print gap125.out): its two rules did not hold. (1) The chain of open edges has a point with more than two neighbours, so the walk about the loop is not one loop (the first run walked without end, 100 s, no print). (2) 0 of the 89 edge points pair to the head's own file under 0.001 mm; the fit moves the edge by up to 1.000 mm. Its gaps come out below zero. No number of it is to be used.
# B5929 (6), line 3b, a read by files, no bar: the gap between the upper and the lower lip's edge near his LEFT mouth corner at a pose, in the fitted film file and in the head's own file under it.
# usage: python3 -B t2_gap125.py <dir of glbio.py> <fitted.glb> <head's own.glb> name=w,name=w,...
# The lip's edge: the longest chain of the skin's open edges about the mouth in the fitted file (as t2_row13.py). In the head's own file: the nearest point at rest to each of those points.
# The chain is cut at its two ends in x at the pose; the half with the higher mean y is the upper edge. The gap at an x is upper y less lower y, each read off its line between points. Level, along the head file's z; no eye, no px.
import sys, numpy as np; sys.path.insert(0, sys.argv[1]); import glbio
def rd(p):
    D = glbio.read_draw(*glbio.load(p), 'head'); return D, D['attrs']['POSITION'].astype(float) * 1000, {k: v.reshape(-1, 3) * 1000 for k, v in zip(D['names'], D['targets'])}
F, RF, TF = rd(sys.argv[2]); O, RO, TO = rd(sys.argv[3]); w = {a: float(b) for a, b in (x.split('=') for x in sys.argv[4].split(','))}
pt = np.round(F['attrs']['_PART'][:, 0]).astype(int); S = F['idx'][(pt[F['idx']] == 0).all(1)]
E_ = np.sort(np.concatenate([S[:, [0, 1]], S[:, [1, 2]], S[:, [2, 0]]]), axis=1); ue, cnt = np.unique(E_, axis=0, return_counts=True); bd = ue[cnt == 1]
inb = lambda i: (abs(RF[i, 0]) < 45) & (RF[i, 1] > -105) & (RF[i, 1] < -78) & (RF[i, 2] > 5); bd = bd[inb(bd[:, 0]) & inb(bd[:, 1])]
par = {}
def find(x):
    while par.setdefault(x, x) != x: par[x] = par[par[x]]; x = par[x]
    return x
for u, v in bd: par[find(int(u))] = find(int(v))
roots = np.array([find(int(u)) for u in bd[:, 0]]); big = max(set(roots), key=lambda r: (roots == r).sum()); bd = bd[roots == big]
nb = {}
for u, v in bd: nb.setdefault(int(u), []).append(int(v)); nb.setdefault(int(v), []).append(int(u))
start = int(bd[0, 0]); order = [start]; prev = None; cur = start
while True:
    nx = [n for n in nb[cur] if n != prev]
    if not nx or nx[0] == start or len(order) > len(nb): break
    prev, cur = cur, nx[0]; order.append(cur)
order = np.array(order); pair = np.array([np.argmin(((RO - RF[i]) ** 2).sum(1)) for i in order]); far = np.linalg.norm(RO[pair] - RF[order], axis=1)
print('fitted %s, the head\'s own %s, pose %s' % (sys.argv[2].split('/')[-1], sys.argv[3].split('/')[-1], sys.argv[4]))
print('   the lip\'s edge: %d points in one chain (every point with two neighbours: %s); paired to the head\'s own file at rest: %d at under 0.001 mm, the farthest %.3f mm' % (len(order), all(len(v) == 2 for v in nb.values()), (far < 1e-3).sum(), far.max()))
def pose(R, T, idx):
    P = R[idx].copy()
    for n, v in w.items(): P += v * T[n][idx]
    return P
def gaps(P, xs):
    a, b = int(np.argmin(P[:, 0])), int(np.argmax(P[:, 0])); lo, hi = min(a, b), max(a, b)
    h1 = P[lo:hi + 1]; h2 = np.concatenate([P[hi:], P[:lo + 1]]); up, dn = (h1, h2) if h1[:, 1].mean() > h2[:, 1].mean() else (h2, h1)
    f = lambda H: np.interp(xs, *zip(*sorted(zip(H[:, 0], H[:, 1]))))
    return P[:, 0].max(), f(up) - f(dn)
for name, P in (('the fitted file', pose(RF, TF, order)), ('the head\'s own file', pose(RO, TO, pair))):
    xm = P[:, 0].max(); xs = np.arange(np.floor(xm) - 9, np.floor(xm) + 0.01, 1.0); _, g = gaps(P, xs)
    print('   %s: his left corner at x %.2f mm; the gap in mm at x %s: %s' % (name, xm, ' '.join('%.0f' % x for x in xs), ' '.join('%.2f' % v for v in g)))
