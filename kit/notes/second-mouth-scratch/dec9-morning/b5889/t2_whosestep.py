# B5929 (6), line 3c, a read by files, no bar: of the change in jawOpen's step on the skin at his right mouth corner between two fitted film files, how much stands already in the head's own two files (the fits' inputs)?
# usage: python3 -B t2_whosestep.py <dir of glbio.py> <older fitted> <newer fitted> <older in> <newer in>   (box as t2_twoheads.py; skin = _PART 0 of the fitted files; paired to the inputs by the nearest point at rest)
import sys, numpy as np; sys.path.insert(0, sys.argv[1]); import glbio
def rd(p):
    D = glbio.read_draw(*glbio.load(p), 'head'); return D['attrs']['POSITION'] * 1000, {k: v.reshape(-1, 3) * 1000 for k, v in zip(D['names'], D['targets'])}, D['attrs'].get('_PART')
PA, TA, pa = rd(sys.argv[2]); PB, TB, pb = rd(sys.argv[3]); IA, UA, _ = rd(sys.argv[4]); IB, UB, _ = rd(sys.argv[5])
pt = np.round(pb[:, 0]).astype(int)
box = np.where((PB[:, 0] > -45) & (PB[:, 0] < -27) & (PB[:, 1] > -100) & (PB[:, 1] < -83) & (PB[:, 2] > 8) & (PB[:, 2] < 28) & (pt == 0))[0]
na = np.array([np.argmin(((IA - PA[i]) ** 2).sum(1)) for i in box]); nb = np.array([np.argmin(((IB - PB[i]) ** 2).sum(1)) for i in box])
ra = np.linalg.norm(IA[na] - PA[box], axis=1); rb = np.linalg.norm(IB[nb] - PB[box], axis=1); sure = (ra < 1e-3) & (rb < 1e-3)
print('paired at rest at under 0.001 mm in both: %d of %d; the lines below read these alone; the other %d are points a fit moved at rest and are not read' % (sure.sum(), len(box), (~sure).sum()))
box = box[sure]; na = na[sure]; nb = nb[sure]
print('skin points in the box: %d; farthest from their pair in the input at rest: older %.3f mm, newer %.3f mm' % (len(box), np.linalg.norm(IA[na] - PA[box], axis=1).max(), np.linalg.norm(IB[nb] - PB[box], axis=1).max()))
for n in ('jawOpen',):
    dout = TB[n][box] - TA[n][box]; din = UB[n][nb] - UA[n][na]; fa = TA[n][box] - UA[n][na]; fb = TB[n][box] - UB[n][nb]
    L = lambda v: np.linalg.norm(v, axis=1)
    print('the step of %s on those points:' % n)
    print('   the fitted files, newer less older: differs at %d, the most %.3f mm, mean %.3f mm' % ((L(dout) > 1e-3).sum(), L(dout).max(), L(dout).mean()))
    print('   the head\'s own files, newer less older: differs at %d, the most %.3f mm, mean %.3f mm' % ((L(din) > 1e-3).sum(), L(din).max(), L(din).mean()))
    print('   the first less the second (what the fits add to the change): over 0.001 mm at %d, the most %.3f mm, mean %.3f mm' % ((L(dout - din) > 1e-3).sum(), L(dout - din).max(), L(dout - din).mean()))
    print('   each fit against its own input: older fit moves the step at %d points, the most %.3f mm; newer fit at %d, the most %.3f mm' % ((L(fa) > 1e-3).sum(), L(fa).max(), (L(fb) > 1e-3).sum(), L(fb).max()))
