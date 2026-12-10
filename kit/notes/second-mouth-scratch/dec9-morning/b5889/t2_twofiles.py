# B5905 (6), a read by files, no bar: two head files point by point, at rest and in the page's laugh peak, draw by draw.
# usage: python3 -B t2_twofiles.py <dir of glbio.py> <a.glb> <b.glb> <name=weight,...>
import sys, numpy as np; sys.path.insert(0, sys.argv[1]); import glbio
wn = {k: float(v) for k, v in (a.split('=') for a in sys.argv[4].split(','))}
def ld(p, name):
    g, b = glbio.load(p); D = glbio.read_draw(g, b, name); P = D['attrs']['POSITION'].astype(float)
    return P, P + sum(wn.get(n, 0) * t.reshape(-1, 3) for n, t in zip(D['names'], D['targets']))
for name in ('head', 'teeth_upper', 'teeth_lower'):
    Pa, Qa = ld(sys.argv[2], name); Pb, Qb = ld(sys.argv[3], name)
    if Pa.shape != Pb.shape: print('%s: points %d and %d: not the same count' % (name, len(Pa), len(Pb))); continue
    dr = np.linalg.norm(Pa - Pb, axis=1) * 1000; dp = np.linalg.norm(Qa - Qb, axis=1) * 1000; m = dp > 0.01
    s = '%s: points %d; at rest differ (over 0.001 mm) %d, most %.3f mm; in the peak differ (over 0.01 mm) %d, most %.3f mm' % (name, len(Pa), (dr > 0.001).sum(), dr.max(), m.sum(), dp.max())
    if m.any():
        lo, hi = Qa[m].min(0) * 1000, Qa[m].max(0) * 1000; d = (Qb - Qa)[m] * 1000
        s += '; of those, b less a: mean dx %+.3f dy %+.3f dz %+.3f mm; their box in a: x %+.1f to %+.1f, y %+.1f to %+.1f, z %+.1f to %+.1f mm' % (d[:, 0].mean(), d[:, 1].mean(), d[:, 2].mean(), lo[0], hi[0], lo[1], hi[1], lo[2], hi[2])
    print(s)
