# prof_abc.py: prof_c.py made general for the three kept stills (A), (B), (C): the fall across the hem by the one rule's own lay
# (hem_rows_g.py --prof as printed, the file untouched), how well its steepest line is set, and what a moved zero does to the last 3 px. Paper.
import re
import numpy as np
from scipy import ndimage as ndi
for tag, W in (('A', 225), ('B', 214), ('C', 165)):
    L = open('t_prof_%s.txt' % tag).read().split('\n'); cuff = float(re.search(r'cuff lum ([\d.]+)', L[0]).group(1))
    p = np.array([float(v) for v in L[1].split()]); t = -26 + 0.5 * np.arange(len(p))
    p1 = ndi.gaussian_filter1d(p, 2.0); d = np.diff(p1); i = np.where(np.abs(t[:-1]) <= 8)[0]; k = i[np.argmin(d[i])]
    sec = d[k - 1] - 2 * d[k] + d[k + 1]; out = p[(t >= 0) & (t <= 0.045 * W)].min()
    def last3(z): return np.interp(np.arange(-3, 0, 0.5) + z, t, p).mean()
    b = last3(0.0)
    print('(%s) cuff %.1f; fall to the least outside %.1f steps; five lines of the fall per half px %s; steepest at %+.2f px, %.1f steps per px; over its neighbours by %.2f and %.2f; second difference %.3f; last 3 px %.1f; zero moved -0.1 px %+.2f steps, +0.1 px %+.2f, -0.4 px %+.2f; as shares of the cuff %+.4f, %+.4f'
          % (tag, cuff, cuff - out, ' '.join('%.2f' % v for v in d[k - 2:k + 3]), t[k] + 0.25, 2 * d[k], d[k - 1] - d[k], d[k + 1] - d[k], sec, b, last3(-0.1) - b, last3(0.1) - b, last3(-0.4) - b, (last3(-0.1) - b) / cuff, (last3(0.1) - b) / cuff))
