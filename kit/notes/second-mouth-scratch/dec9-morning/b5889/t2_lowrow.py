# B5929 (6), line 8, a read by files, no bar: the draw teeth_lower in two fitted film files, point by point (the same count and order), at rest and shape by shape; the fit's laugh weights beside.
# usage: python3 -B t2_lowrow.py <dir of glbio.py> <fitted A> <fitted B> <fit.json>
import sys, json, numpy as np; sys.path.insert(0, sys.argv[1]); import glbio
w = json.load(open(sys.argv[4]))['faces']['laugh']
def rd(p):
    D = glbio.read_draw(*glbio.load(p), 'teeth_lower'); return D['attrs']['POSITION'].astype(float) * 1000, {n: t.reshape(-1, 3) * 1000 for n, t in zip(D['names'], D['targets'])}
RA, TA = rd(sys.argv[2]); RB, TB = rd(sys.argv[3]); L = lambda v: np.linalg.norm(v, axis=1)
print('A %s, B %s: teeth_lower %d and %d points' % (sys.argv[2].split('/')[-1], sys.argv[3].split('/')[-1], len(RA), len(RB)))
d = RB - RA; print('   at rest, B less A: differs at %d points; in y %.3f mm in the mean (from %.3f to %.3f); the most %.3f mm in all' % ((L(d) > 1e-3).sum(), d[:, 1].mean(), d[:, 1].min(), d[:, 1].max(), L(d).max()))
tot = d.copy()
for n in sorted(TB):
    e = TB[n] - TA[n]; wt = w.get(n, 0.0); tot += wt * e
    if L(e).max() > 1e-3: print('   the step of %-20s B less A: differs at %d; in y %.3f mm in the mean (from %.3f to %.3f); weight at the fit\'s laugh %.2f, so %.3f mm in y in the mean there' % (n, (L(e) > 1e-3).sum(), e[:, 1].mean(), e[:, 1].min(), e[:, 1].max(), wt, wt * e[:, 1].mean()))
print('   at the fit\'s laugh in all, B less A: in y %.3f mm in the mean (from %.3f to %.3f)' % (tot[:, 1].mean(), tot[:, 1].min(), tot[:, 1].max()))
