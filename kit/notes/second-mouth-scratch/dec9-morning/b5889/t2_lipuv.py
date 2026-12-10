# B5929 (6), line 8, beside t2_whoselip.py: the upper lip's points that tool left unread (a fit moved them at rest), paired by their place on the skin's picture (TEXCOORD_0) as t2_27.py pairs:
# a pair counts when one point alone of the other file stands within 1e-6 of that place and within 1.5 mm at rest.
# usage: python3 -B t2_lipuv.py <dir of glbio.py> <fitted A> <fitted B> <in A> <in B> <fit.json>   (the same box as t2_whoselip.py)
import sys, json, numpy as np; sys.path.insert(0, sys.argv[1]); import glbio
w = json.load(open(sys.argv[6]))['faces']['laugh']
def rd(p):
    D = glbio.read_draw(*glbio.load(p), 'head'); R = D['attrs']['POSITION'].astype(float) * 1000; P = R.copy()
    for n, t in zip(D['names'], D['targets']):
        if n in w: P = P + w[n] * t.reshape(-1, 3) * 1000
    return R, P, D['attrs'].get('_PART'), D['attrs']['TEXCOORD_0'].astype(float)
RA, PA, _, ua = rd(sys.argv[2]); RB, PB, pb, ub = rd(sys.argv[3]); IA, QA, _, va = rd(sys.argv[4]); IB, QB, _, vb = rd(sys.argv[5])
pt = np.round(pb[:, 0]).astype(int); box = np.where((RB[:, 0] > -13.5) & (RB[:, 0] < 13.1) & (RB[:, 1] > -92) & (RB[:, 1] < -76) & (RB[:, 2] > 15) & (pt == 0))[0]
L = lambda v: np.linalg.norm(v, axis=1)
def one(uvI, RI, uv, r):
    c = np.where((np.abs(uvI - uv).max(1) < 1e-6) & (L(RI - r) < 1.5))[0]; return c[0] if len(c) == 1 else -1
rows = []; atrest = 0
for i in box:
    a, ia, ib = one(ua, RA, ub[i], RB[i]), one(va, IA, ub[i], RB[i]), one(vb, IB, ub[i], RB[i])
    if min(a, ia, ib) < 0: continue
    if max(L((RA[a] - RB[i])[None]), L((IA[ia] - RB[i])[None]), L((IB[ib] - RB[i])[None])) < 1e-3: atrest += 1; continue
    rows.append((i, a, ia, ib))
print('skin points of B in the box %d; paired by the picture\'s place in all four files %d, of them %d also at rest (read by t2_whoselip.py) and %d moved at rest by a fit (read here); not paired %d' % (len(box), atrest + len(rows), atrest, len(rows), len(box) - atrest - len(rows)))
if rows:
    b, a, ia, ib = map(np.array, zip(*rows)); dfit = PB[b] - PA[a]; din = QB[ib] - QA[ia]
    print('   at rest: fit B moved them by %.3f to %.3f mm from its input, fit A by %.3f to %.3f mm; the two inputs apart by at most %.4f mm' % (L(RB[b] - IB[ib]).min(), L(RB[b] - IB[ib]).max(), L(RA[a] - IA[ia]).min(), L(RA[a] - IA[ia]).max(), L(IB[ib] - IA[ia]).max()))
    print('   at the fit\'s laugh, B less A: the fitted files differ at %d, in y by %.2f mm in the mean (from %.2f to %.2f); the head\'s own files at %d, in y by %.2f mm in the mean (from %.2f to %.2f)' % ((L(dfit) > 1e-3).sum(), dfit[:, 1].mean(), dfit[:, 1].min(), dfit[:, 1].max(), (L(din) > 1e-3).sum(), din[:, 1].mean(), din[:, 1].min(), din[:, 1].max()))
    e = dfit - din; print('   what the fits add (the first less the second): over 0.001 mm at %d, in y by %.2f mm in the mean (from %.2f to %.2f), the most %.3f mm in all' % ((L(e) > 1e-3).sum(), e[:, 1].mean(), e[:, 1].min(), e[:, 1].max(), L(e).max()))
    k = np.argsort(RB[b, 1])[:8]; print('   the 8 lowest of them at rest (the lip\'s rim), y at rest -> y at the laugh in A, in B; in A\'s input, in B\'s input: ' + '; '.join('%.1f -> %.1f, %.1f; %.1f, %.1f' % (RB[b[j], 1], PA[a[j], 1], PB[b[j], 1], QA[ia[j], 1], QB[ib[j], 1]) for j in k))
