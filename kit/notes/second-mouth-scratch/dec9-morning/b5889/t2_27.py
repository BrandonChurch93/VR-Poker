# B5929 (6), line 3c, a read by files, no bar: the 27 skin points at his right mouth corner that t2_whosestep.py left unread (a fit moved them at rest).
# They are paired here by their place on the skin's picture (TEXCOORD_0, which no fit of mine writes): a pair counts when one point alone of the input stands within 1e-6 of it and within 1.5 mm at rest.
# usage: python3 -B t2_27.py <dir of glbio.py> <older fitted> <newer fitted> <older in> <newer in>
import sys, numpy as np; sys.path.insert(0, sys.argv[1]); import glbio
def rd(p):
    D = glbio.read_draw(*glbio.load(p), 'head'); return D['attrs']['POSITION'].astype(float) * 1000, {k: v.reshape(-1, 3) * 1000 for k, v in zip(D['names'], D['targets'])}, D['attrs'].get('_PART'), D['attrs']['TEXCOORD_0'].astype(float)
PA, TA, pa, ua = rd(sys.argv[2]); PB, TB, pb, ub = rd(sys.argv[3]); IA, UA, _, via = rd(sys.argv[4]); IB, UB, _, vib = rd(sys.argv[5])
pt = np.round(pb[:, 0]).astype(int)
box = np.where((PB[:, 0] > -45) & (PB[:, 0] < -27) & (PB[:, 1] > -100) & (PB[:, 1] < -83) & (PB[:, 2] > 8) & (PB[:, 2] < 28) & (pt == 0))[0]
near = lambda I, P: np.array([np.argmin(((I - p) ** 2).sum(1)) for p in P])
rb = np.linalg.norm(IB[near(IB, PB[box])] - PB[box], axis=1); ia = near(PA, PB[box]); ra = np.linalg.norm(IA[near(IA, PA[ia])] - PA[ia], axis=1)
left = box[~((rb < 1e-3) & (ra < 1e-3))]; print('skin points in the box %d; left unread by t2_whosestep.py: %d' % (len(box), len(left)))
def byuv(uvI, I, uv, p):
    c = np.where((np.abs(uvI - uv).max(1) < 1e-6) & (np.linalg.norm(I - p, axis=1) < 1.5))[0]; return c
L = lambda v: np.linalg.norm(v, axis=1); rows = []
for i in left:
    cb = byuv(vib, IB, ub[i], PB[i]); j = np.where(np.abs(ua - ub[i]).max(1) < 1e-6)[0]; j = j[np.linalg.norm(PA[j] - PB[i], axis=1) < 1.5]
    if len(cb) != 1 or len(j) != 1: rows.append(None); continue
    ca = byuv(via, IA, ua[j[0]], PA[j[0]])
    if len(ca) != 1: rows.append(None); continue
    rows.append((i, j[0], ca[0], cb[0]))
ok = [r for r in rows if r]; print('paired by the skin picture\'s place in all four files: %d of %d; not paired: %d' % (len(ok), len(left), len(left) - len(ok)))
if ok:
    b, a, ca, cb = map(np.array, zip(*ok))
    print('   at rest: the newer fit moved them from its input by %.3f to %.3f mm; the older fit by %.3f to %.3f mm; the two inputs apart by at most %.4f mm; the two fitted files apart by at most %.4f mm' % (L(PB[b] - IB[cb]).min(), L(PB[b] - IB[cb]).max(), L(PA[a] - IA[ca]).min(), L(PA[a] - IA[ca]).max(), L(IB[cb] - IA[ca]).max(), L(PB[b] - PA[a]).max()))
    n = 'jawOpen'; dout = TB[n][b] - TA[n][a]; din = UB[n][cb] - UA[n][ca]; fa = TA[n][a] - UA[n][ca]; fb = TB[n][b] - UB[n][cb]
    print('   the step of jawOpen: the fitted files, newer less older: differs at %d, the most %.3f mm, mean %.3f' % ((L(dout) > 1e-3).sum(), L(dout).max(), L(dout).mean()))
    print('   the head\'s own files, newer less older: differs at %d, the most %.3f mm, mean %.3f' % ((L(din) > 1e-3).sum(), L(din).max(), L(din).mean()))
    print('   what the fits add to the change (the first less the second): over 0.001 mm at %d, the most %.3f mm, mean %.3f' % ((L(dout - din) > 1e-3).sum(), L(dout - din).max(), L(dout - din).mean()))
    print('   each fit against its own input, the step of jawOpen: the older fit changes it at %d points, the most %.3f mm; the newer at %d, the most %.3f mm' % ((L(fa) > 1e-3).sum(), L(fa).max(), (L(fb) > 1e-3).sum(), L(fb).max()))
