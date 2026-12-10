# lip_sum.py: from t_lip_mm.txt, film less rough by station (mm from the edge ring), means over bands, for both ways of reading a row.
import numpy as np
L = [l for l in open('/tmp/wp/hemr/t_lip_mm.txt')]
st = None; k = 0
for i, l in enumerate(L):
    if l.startswith('mm from the edge ring'):
        st = np.array([float(v) for v in l.split('|')[1:]]); r = np.array([float(v) for v in L[i + 1].split('|')[1:]]); f = np.array([float(v) for v in L[i + 2].split('|')[1:]])
        way = L[i + 1].split('by the ')[1].split('|')[0].strip(); d = f - r
        for a, b in ((-8.0, -6.0), (-5.5, -4.0), (-3.5, -1.5), (-1.0, -0.5)):
            q = (st >= a) & (st <= b); print('%s: film less rough over %+.1f to %+.1f mm: mean %+.3f (from %+.3f to %+.3f); rough %.3f, film %.3f (means)' % (way, a, b, d[q].mean(), d[q].min(), d[q].max(), r[q].mean(), f[q].mean()))
