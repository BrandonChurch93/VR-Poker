# colprof.py <png> <box> <name> [dx]: one column of the cell (the middle of the picture's dark field + dx), told top to bottom in runs of kinds (scratch)
import sys, numpy as np
from PIL import Image
im = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float); x0, y0, x1, y1 = map(int, sys.argv[2].split(',')); c = im[y0:y1, x0:x1]
W = np.array([0.2126, 0.7152, 0.0722]); lum = c @ W
dx = int(sys.argv[4]) if len(sys.argv) > 4 else 0
d = lum < 60; ys, xs = np.nonzero(d[60:160]); x = dx if dx > 0 else int(np.median(xs))
def kind(p, l):
    if l > 140 and p.max() - p.min() < 75: return 'tooth'
    if l < 60: return 'dark'
    return 'light'
runs = []; 
for y in range(40, 200):
    k = kind(c[y, x], lum[y, x])
    if runs and runs[-1][0] == k: runs[-1][2] = y; runs[-1][3].append(c[y, x])
    else: runs.append([k, y, y, [c[y, x]]])
print(sys.argv[3], 'column', x, ':', '; '.join('%s %d-%d (%d %d %d)' % (k, a, b, *np.median(np.array(p), 0)) for k, a, b, p in runs))
