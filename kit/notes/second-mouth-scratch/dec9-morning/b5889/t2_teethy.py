# B5905 (6), a read by files, no bar: the upper teeth draw's lowest point by bands of x, at rest and with each shape of the page's laugh peak that moves it; head-file mm.
# usage: python3 -B t2_teethy.py <dir of glbio.py> <head.glb> <name=weight,...>
import sys, numpy as np; sys.path.insert(0, sys.argv[1]); import glbio
wn = {k: float(v) for k, v in (a.split('=') for a in sys.argv[3].split(','))}
g, b = glbio.load(sys.argv[2]); D = glbio.read_draw(g, b, 'teeth_upper'); P = D['attrs']['POSITION'].astype(float) * 1000
T = {n: t.reshape(-1, 3) * 1000 for n, t in zip(D['names'], D['targets']) if wn.get(n, 0) and np.abs(t).max() > 1e-7}
bands = [(-40, -30), (-30, -15), (-15, -5), (-5, 5), (5, 15), (15, 30), (30, 40)]
def low(Q): return ' '.join('%.2f' % Q[(Q[:, 0] >= a) & (Q[:, 0] < c), 1].min() if ((Q[:, 0] >= a) & (Q[:, 0] < c)).any() else 'none' for a, c in bands)
print('%s teeth_upper: points %d; bands of x (mm): %s' % (sys.argv[2].split('/')[-1], len(P), ' '.join('%+d..%+d' % bc for bc in bands)))
print('   lowest y at rest: ' + low(P)); print('   highest y at rest: ' + ' '.join('%.2f' % P[(P[:, 0] >= a) & (P[:, 0] < c), 1].max() for a, c in bands))
for n, t in T.items(): print('   shape %s at %.2f: step dy mean %+.3f, least %+.3f, most %+.3f mm; dz mean %+.3f' % (n, wn[n], (wn[n] * t[:, 1]).mean(), (wn[n] * t[:, 1]).min(), (wn[n] * t[:, 1]).max(), (wn[n] * t[:, 2]).mean()))
print('   lowest y in the peak: ' + low(P + sum(wn[n] * t for n, t in T.items())))
