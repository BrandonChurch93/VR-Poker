# B5929 (6), line 8 (mouth-inside, film: the lower row 12 px against the upper row's 19, 0.63 against 0.58), a read by files, no bar, no light, no eye:
# at the laugh's peak, level from the front along the head file's z, in the middle third of the upper row, column by column (0.25 mm):
#   the upper row's height that the upper lip leaves bare = (the lower of: the upper lip's lowest skin, the upper teeth's top) less the upper teeth's lowest;
#   the lower row's height that the lower lip leaves bare = the lower teeth's top less (the higher of: the lower lip's highest skin, the lower teeth's lowest).
# Skin = _PART 0 triangles of the draw head with z over 5 mm; upper lip = skin over the mouth's middle line, lower lip = skin under it (the middle line: midway between the two rows' facing edges in each column).
# The test reads px from the seat's eye on a drawn still; this is level and in mm, so its share is near the test's and not the test's.
# usage: python3 -B t2_rows8.py <dir of glbio.py> <head.glb> <fit.json>
import sys, json, numpy as np; sys.path.insert(0, sys.argv[1]); import glbio
g, b = glbio.load(sys.argv[2]); w = json.load(open(sys.argv[3]))['faces']['laugh']
def posed(name):
    D = glbio.read_draw(g, b, name); P = D['attrs']['POSITION'].astype(float) * 1000
    for n, t in zip(D['names'], D['targets']):
        if n in w: P = P + w[n] * t.reshape(-1, 3) * 1000
    return D, P
H, PH = posed('head'); U, PU = posed('teeth_upper'); Lw, PL = posed('teeth_lower')
pt = np.round(H['attrs']['_PART'][:, 0]).astype(int); S = H['idx'][(pt[H['idx']] == 0).all(1)]
x0, x1 = PU[:, 0].min(), PU[:, 0].max(); a, c = x0 + (x1 - x0) / 3, x1 - (x1 - x0) / 3; N = int((c - a) / 0.25)
def samples(P, T):
    out = []
    for i, j in np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]):
        if max(P[i, 0], P[j, 0]) < a or min(P[i, 0], P[j, 0]) > c: continue
        k = max(2, int(np.linalg.norm(P[i] - P[j]) / 0.03) + 1); s = np.linspace(0, 1, k)[:, None]; out.append(P[i] * (1 - s) + P[j] * s)
    Q = np.concatenate(out); Q = Q[(Q[:, 0] >= a) & (Q[:, 0] < c)]; return Q, np.clip(((Q[:, 0] - a) / 0.25).astype(int), 0, N - 1)
def ext(Q, col, fn, init):
    v = np.full(N, init); fn.at(v, col, Q[:, 1]); return v
QU, cu = samples(PU, U['idx']); QL, cl = samples(PL, Lw['idx'])
ut, ub = ext(QU, cu, np.maximum, -np.inf), ext(QU, cu, np.minimum, np.inf); lt, lb = ext(QL, cl, np.maximum, -np.inf), ext(QL, cl, np.minimum, np.inf)
mid = (ub + lt) / 2
QS, cs = samples(PH, S[(PH[S][:, :, 2] > 5).all(1) & (np.abs(PH[S][:, :, 1] - np.median(mid)) < 40).all(1)])
up = QS[:, 1] > mid[cs]; ul = ext(QS[up], cs[up], np.minimum, np.inf); ll = ext(QS[~up], cs[~up], np.maximum, -np.inf)
uh = np.maximum(0, np.minimum(ul, ut) - ub); lh = np.maximum(0, lt - np.maximum(ll, lb)); m = np.median
print('%s, laugh jawOpen %s: the middle third of the upper row x %.2f to %.2f mm, %d columns of 0.25 mm' % (sys.argv[2].split('/')[-1], w.get('jawOpen'), a, c, N))
print('   medians, head-file mm: upper lip\'s lowest skin y %.2f; upper teeth top %.2f, lowest %.2f; lower teeth top %.2f, lowest %.2f; lower lip\'s highest skin y %.2f' % (m(ul), m(ut), m(ub), m(lt), m(lb), m(ll)))
print('   bare height: upper row %.2f mm, lower row %.2f mm; the lower over the upper %.3f (the bar reads px from the seat: 0.58); the gap between the rows %.2f mm' % (m(uh), m(lh), m(lh) / m(uh), m(ub - lt)))
print('   for 0.58 by this level reading the lower row would stand bare by %.2f mm, %.2f mm less than it does' % (0.58 * m(uh), m(lh) - 0.58 * m(uh)))
