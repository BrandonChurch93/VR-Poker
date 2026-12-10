# fixprof.py STILL...: the luma across the hem on the four lines of the right cuff at frame 833 with NO slide and no search for the edge (a plain
# material has no pale lip for hem_bars.py's walk to hold to): the line as given is 0; each px step along the line's normal is the median along the
# line; the four lines averaged; printed in bands of 0.02 W from 0.20 W in (minus) to 0.10 W out (plus), luma of 255. A read.
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as ndi
LINES = ['1502,1190;1685,1130', '1495,1182;1675,1118', '1498,1186;1680,1124', '1500,1192;1683,1132']
if os.path.exists('/tmp/wp/hemr/line4.txt'): LINES[3] = open('/tmp/wp/hemr/line4.txt').read().strip()
W = 225.0; t = np.arange(-0.20 * W, 0.10 * W + 0.5, 1.0); edges = np.arange(-0.20, 0.1001, 0.02)
def prof(f):
    L = np.asarray(Image.open(f).convert('RGB'), dtype=float) @ [0.2126, 0.7152, 0.0722]; out = []
    for l in LINES:
        (x0, y0), (x1, y1) = [[float(v) for v in q.split(',')] for q in l.split(';')]; n = int(np.hypot(x1 - x0, y1 - y0)); s = np.linspace(0, 1, n)
        x = x0 + s * (x1 - x0); y = y0 + s * (y1 - y0); tx, ty = (x1 - x0) / n, (y1 - y0) / n; nx, ny = -ty, tx
        S = ndi.map_coordinates(L, [y[None, :] + t[:, None] * ny, x[None, :] + t[:, None] * nx], order=1, mode='nearest'); out.append(np.median(S, axis=1))
    return np.mean(out, axis=0)
print('band, W from the line (minus in the cuff, plus past it) | ' + ' | '.join('%+.2f' % a for a in edges[:-1]))
for f in sys.argv[1:]:
    p = prof(f); print('%s | %s' % (f.split('/')[-2] + '/' + os.path.basename(f)[:-4], ' | '.join('%.1f' % p[(t >= a * W) & (t < (a + 0.02) * W)].mean() for a in edges[:-1])))
