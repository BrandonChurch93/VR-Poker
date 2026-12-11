# prof_c.py: the profile across the hem on the kept still (C) by the one rule's own lay (hem_rows_g.py --prof, as printed, not touched):
# the fall across the edge, its steepest lines, and what a shift of the zero does to the last 3 px. Paper.
import numpy as np
from scipy import ndimage as ndi
p = np.array([float(v) for v in open('t_prof_C.txt').read().split('\n')[1].split()]); t = -26 + 0.5 * np.arange(len(p))
print('t px    : ' + ' '.join('%6.1f' % v for v in t[(t >= -8) & (t <= 8)]))
print('luma    : ' + ' '.join('%6.1f' % v for v in p[(t >= -8) & (t <= 8)]))
p1 = ndi.gaussian_filter1d(p, 2.0); d = np.diff(p1)
print('fall/0.5: ' + ' '.join('%6.2f' % v for v in d[(t[:-1] >= -8) & (t[:-1] <= 8)]))
i = np.where(np.abs(t[:-1]) <= 8)[0]; k = i[np.argmin(d[i])]
print('steepest line at t %+.2f, fall %.2f steps per 0.5 px = %.1f steps per px; its neighbours %.2f and %.2f' % (t[k] + 0.25, d[k], 2 * d[k], d[k - 1], d[k + 1]))
print('second differences about it: %.3f (the curve of the second order divides by this)' % (d[k - 1] - 2 * d[k] + d[k + 1]))
cuff = 119.2; out = p[(t >= 0) & (t <= 0.045 * 165)].min()
print('cuff %.1f, least outside within 0.045 W %.1f, fall %.1f steps; rim (highest in 0.045 W in) %.1f' % (cuff, out, cuff - out, p[(t >= -0.045 * 165) & (t <= 0)].max()))
def last3(z): return np.interp(np.arange(-3, 0, 0.5) + z, t, p).mean()
base = last3(0.0)
print('last 3 px at the zero: %.1f' % base)
for z in (-0.5, -0.3, -0.2, -0.1, -0.05, 0.05, 0.1, 0.2, 0.3, 0.5): print('  zero moved %+.2f px: last 3 px %+.2f steps' % (z, last3(z) - base))
