# B5929 (6), line 8, a read by files, no bar: the upper lip's skin in the middle third of the upper row, at the fit's own laugh. Between two fitted film files, how far the skin's posed place differs,
# and how much of that stands already in the head's own two files under them. Points paired by the nearest at rest; only pairs under 0.001 mm in all are read.
# usage: python3 -B t2_whoselip.py <dir of glbio.py> <fitted A> <fitted B> <in A> <in B> <fit.json>   (box at rest, head-file mm: x -13.5 to 13.1, y -92 to -76, z over 15; skin = _PART 0 of fitted B)
import sys, json, numpy as np; sys.path.insert(0, sys.argv[1]); import glbio
w = json.load(open(sys.argv[6]))['faces']['laugh']
def rd(p):
    D = glbio.read_draw(*glbio.load(p), 'head'); R = D['attrs']['POSITION'].astype(float) * 1000; P = R.copy()
    for n, t in zip(D['names'], D['targets']):
        if n in w: P = P + w[n] * t.reshape(-1, 3) * 1000
    return R, P, D['attrs'].get('_PART'), {n: t.reshape(-1, 3) * 1000 for n, t in zip(D['names'], D['targets']) if n in w}
RA, PA, _, TA = rd(sys.argv[2]); RB, PB, pb, TB = rd(sys.argv[3]); IA, QA, _, UA = rd(sys.argv[4]); IB, QB, _, UB = rd(sys.argv[5])
pt = np.round(pb[:, 0]).astype(int); box = np.where((RB[:, 0] > -13.5) & (RB[:, 0] < 13.1) & (RB[:, 1] > -92) & (RB[:, 1] < -76) & (RB[:, 2] > 15) & (pt == 0))[0]
near = lambda I, P: np.array([np.argmin(((I - p) ** 2).sum(1)) for p in P]); L = lambda v: np.linalg.norm(v, axis=1)
a = near(RA, RB[box]); ia = near(IA, RB[box]); ib = near(IB, RB[box])
sure = (L(RA[a] - RB[box]) < 1e-3) & (L(IA[ia] - RB[box]) < 1e-3) & (L(IB[ib] - RB[box]) < 1e-3)
print('A %s, B %s; skin points of B in the box %d; paired at rest under 0.001 mm in all four files: %d (the others, moved at rest by a fit, are not read)' % (sys.argv[2].split('/')[-1], sys.argv[3].split('/')[-1], len(box), sure.sum()))
b = box[sure]; a = a[sure]; ia = ia[sure]; ib = ib[sure]
dfit = PB[b] - PA[a]; din = QB[ib] - QA[ia]
print('   at the fit\'s laugh, B less A: the fitted files differ at %d points, in y by %.2f mm in the mean (from %.2f to %.2f), the most %.3f mm in all' % ((L(dfit) > 1e-3).sum(), dfit[:, 1].mean(), dfit[:, 1].min(), dfit[:, 1].max(), L(dfit).max()))
print('   the head\'s own files, B\'s less A\'s: differ at %d points, in y by %.2f mm in the mean (from %.2f to %.2f), the most %.3f mm in all' % ((L(din) > 1e-3).sum(), din[:, 1].mean(), din[:, 1].min(), din[:, 1].max(), L(din).max()))
print('   what the fits add (the first less the second): over 0.001 mm at %d, the most %.3f mm' % ((L(dfit - din) > 1e-3).sum(), L(dfit - din).max()))
for n in sorted(TB):
    if n in TA and n in UA and n in UB:
        e = L(w[n] * (TB[n][b] - TA[n][a])); f = L(w[n] * (UB[n][ib] - UA[n][ia]))
        if e.max() > 1e-3 or f.max() > 1e-3: print('      by shape %-20s (weight %.2f): the fitted files differ by at most %.3f mm, the head\'s own by at most %.3f mm' % (n, w[n], e.max(), f.max()))
d = np.where(L(dfit) > 1e-3)[0]; o = d[np.argsort(RB[b[d], 1])]
print('   the points that differ, at rest x y z -> y at the laugh in A, in B: ' + '; '.join('%.1f %.1f %.1f -> %.1f, %.1f' % (*RB[b[k]], PA[a[k], 1], PB[b[k], 1]) for k in o))
print('   the paired points that do not differ: rest y from %.1f to %.1f' % (RB[b[L(dfit) <= 1e-3], 1].min(), RB[b[L(dfit) <= 1e-3], 1].max()))
