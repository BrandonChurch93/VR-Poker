# tb.py: the there-and-back copy of the kept still (C) set beside the still (B6208 (2)). Paper from hem_rows_g.py's prints and its two saved lays.
import numpy as np
from scipy import ndimage as ndi
def rd(f):
    L = open(f).read().split('\n'); p = np.array([float(v) for v in L[1].split()]); return p, -26 + 0.5 * np.arange(len(p))
s, t = rd('t_tb_still.txt'); o, _ = rd('t_tb_copy_own.txt'); k, _ = rd('t_tb_copy_kept.txt')
sel = (t >= -4) & (t <= 4)
print('t px               : ' + ' '.join('%6.1f' % v for v in t[sel]))
print('the still          : ' + ' '.join('%6.1f' % v for v in s[sel]))
print('copy, still\'s lay  : ' + ' '.join('%+6.1f' % v for v in (k - s)[sel]))
print('copy, its own lay  : ' + ' '.join('%+6.1f' % v for v in (o - s)[sel]))
near = np.abs(t) <= 0.5
print('within 0.5 px of the edge, copy less still: by the still\'s lay %+.2f to %+.2f (mean %+.2f); by its own lay %+.2f to %+.2f (mean %+.2f)' % ((k - s)[near].min(), (k - s)[near].max(), (k - s)[near].mean(), (o - s)[near].min(), (o - s)[near].max(), (o - s)[near].mean()))
l3 = (t >= -3) & (t < 0)
print('last 3 px: still %.2f; copy by the still\'s lay %.2f (%+.2f); copy by its own lay %.2f (%+.2f)' % (s[l3].mean(), k[l3].mean(), k[l3].mean() - s[l3].mean(), o[l3].mean(), o[l3].mean() - s[l3].mean()))
# which shift of the still's profile gives the copy's own-lay profile best, within 6 px of the edge
w = np.abs(t) <= 6; best = min(((np.mean((np.interp(t[w] + z, t, s) - o[w]) ** 2), z) for z in np.arange(-1, 1.001, 0.01)))
print('the copy\'s own-lay profile is the still\'s moved %+.2f px (rms left %.2f steps; rms with no move %.2f)' % (best[1], best[0] ** 0.5, np.mean((s[w] - o[w]) ** 2) ** 0.5))
a = np.load('lay_still/left.npy'); b = np.load('lay_copy/left.npy'); d = b - a
print('the lays (each column\'s slide with the zero in), copy less still, px: mean %+.3f, least %+.3f, most %+.3f, sd %.3f; first third %+.3f, middle %+.3f, last third %+.3f; %d columns' % (d.mean(), d.min(), d.max(), d.std(), d[:len(d)//3].mean(), d[len(d)//3:2*len(d)//3].mean(), d[2*len(d)//3:].mean(), len(d)))
for nm, p in (('still', s), ('copy by its own lay', o), ('copy by the still\'s lay', k)):
    p1 = ndi.gaussian_filter1d(p, 2.0); dd = np.diff(p1); i = np.where(np.abs(t[:-1]) <= 8)[0]; q = i[np.argmin(dd[i])]
    print('  %s: five lines of the fall %s; steepest at %+.2f px; second difference %.3f' % (nm, ' '.join('%.2f' % v for v in dd[q - 2:q + 3]), t[q] + 0.25, dd[q - 1] - 2 * dd[q] + dd[q + 1]))
