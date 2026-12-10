# where.py A B: where two stills differ by more than 8 of 255, split at x 1380 (the two cuffs): count, box, and the middle line of each (x, y at eight places along its longer way)
import sys, numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int); b = np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(int)
d = np.abs(a - b).max(2) > 8; ys, xs = np.nonzero(d); print('px over 8:', d.sum(), 'greatest', np.abs(a - b).max())
for nm, m in (('left of 1380', xs < 1380), ('right of 1380', xs >= 1380)):
    x, y = xs[m], ys[m]
    if len(x) == 0: print(nm, 'none'); continue
    print(nm, len(x), 'box x %d to %d, y %d to %d' % (x.min(), x.max(), y.min(), y.max()))
    if x.max() - x.min() >= y.max() - y.min():
        pts = [(q, np.median(y[np.abs(x - q) <= 2])) for q in np.linspace(np.percentile(x, 3), np.percentile(x, 97), 8).round()]
    else:
        pts = [(np.median(x[np.abs(y - q) <= 2]), q) for q in np.linspace(np.percentile(y, 3), np.percentile(y, 97), 8).round()]
    print('  ' + ';'.join('%.0f,%.1f' % p for p in pts))
