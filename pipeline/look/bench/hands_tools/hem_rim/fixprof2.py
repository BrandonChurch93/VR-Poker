# fixprof2.py: per line of the right cuff at frame 833 and per tier, the luma across the hem with the edge found ONCE, on the frame as it stands
# (the steepest fall of the median profile within 20 px of the line as given, 1.5 px blur), and that same place used for the other stills of the
# tier (a plain material has no pale lip to find). No slide along the line. Printed: the cuff (median 0.06 to 0.18 W in), the most within
# 0.045 W of the edge and where, that over the cuff, the mean of the last 3 px over the cuff; then film less rough. Luma of 255. A read.
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as ndi
LINES = ['1502,1190;1685,1130', '1495,1182;1675,1118', '1498,1186;1680,1124', '1500,1192;1683,1132']
if os.path.exists('/tmp/wp/hemr/line4.txt'): LINES[3] = open('/tmp/wp/hemr/line4.txt').read().strip()
W = 225.0; t = np.arange(-0.20 * W - 20, 0.10 * W + 20.5, 0.5)
def prof(f, l):
    L = np.asarray(Image.open(f).convert('RGB'), dtype=float) @ [0.2126, 0.7152, 0.0722]
    (x0, y0), (x1, y1) = [[float(v) for v in q.split(',')] for q in l.split(';')]; n = int(np.hypot(x1 - x0, y1 - y0)); s = np.linspace(0, 1, n)
    x = x0 + s * (x1 - x0); y = y0 + s * (y1 - y0); tx, ty = (x1 - x0) / n, (y1 - y0) / n; nx, ny = -ty, tx
    return np.median(ndi.map_coordinates(L, [y[None, :] + t[:, None] * ny, x[None, :] + t[:, None] * nx], order=1, mode='nearest'), axis=1)
out = {}
for tier in ('rough', 'film'):
    for i, l in enumerate(LINES):
        p0 = prof('oc_%s/as_it_stands.png' % tier, l); g = np.diff(ndi.gaussian_filter1d(p0, 3.0)); z = np.where(np.abs(t[:-1]) <= 20)[0]; zero = t[z[np.argmin(g[z])]] + 0.25
        for still in sys.argv[1:]:
            p = prof('oc_%s/%s.png' % (tier, still), l); u = t - zero
            cuff = np.median(p[(u >= -0.18 * W) & (u <= -0.06 * W)]); ri = np.where((u >= -0.045 * W) & (u <= 0))[0]; k = ri[np.argmax(p[ri])]
            deep = np.median(p[(u >= -0.20 * W) & (u <= -0.12 * W)]); past = np.median(p[(u >= 0.04 * W) & (u <= 0.10 * W)])
            out[(tier, still, i)] = (zero, cuff, p[k], u[k], p[k] / cuff, p[(u >= -3) & (u < 0)].mean() / cuff, deep, past)
print('still | tier | the edge from the line as given, px | cuff | most within 0.045 W, its luma | where, px | most over cuff | last 3 px over cuff | 0.12 to 0.20 W in | 0.04 to 0.10 W past')
for still in sys.argv[1:]:
    for tier in ('rough', 'film'):
        v = [out[(tier, still, i)] for i in range(4)]; print('%s | %s | %s' % (still, tier, ' | '.join(', '.join(('%.3f' if j in (4, 5) else '%.1f') % r[j] for r in v) for j in range(8))))
    a = [out[('rough', still, i)] for i in range(4)]; b = [out[('film', still, i)] for i in range(4)]
    print('%s | film less rough | - | %s | %s | - | %s | %s | %s | %s' % (still, ', '.join('%+.1f' % (y[1] - x[1]) for x, y in zip(a, b)), ', '.join('%+.1f' % (y[2] - x[2]) for x, y in zip(a, b)), ', '.join('%+.3f' % (y[4] - x[4]) for x, y in zip(a, b)), ', '.join('%+.3f' % (y[5] - x[5]) for x, y in zip(a, b)), ', '.join('%+.1f' % (y[6] - x[6]) for x, y in zip(a, b)), ', '.join('%+.1f' % (y[7] - x[7]) for x, y in zip(a, b))))
