# hemtest.py TIER DIR...: the sums of tests/hands.cuff-hem-edge.test.ts on a picture made in /tmp (reads only; the test itself is not run on them)
import sys, numpy as np
from PIL import Image
tier = sys.argv[1]
def rnd(x): return int(np.floor(x + 0.5))
for d in sys.argv[2:]:
    if tier == 'film': P = np.asarray(Image.open(d + '/denim_color.png').convert('RGB')).astype(float); x0, yTop, size = 0, 0, P.shape[1]
    else: P = np.asarray(Image.open(d + '/rough_sheet_colour.png').convert('RGB')).astype(float); x0, yTop, size = 736, P.shape[0] - 528, 512
    L = P @ [0.2126, 0.7152, 0.0722]; line = lambda v: yTop + rnd((1 - v) * size - 0.5)
    xa, xb = x0 + int(0.6 * size), x0 + int(0.95 * size); ll = lambda y: L[y, xa:xb]
    def patches(a, b):
        ys = range(line(b), line(a) + 1); along = sum(ll(y) for y in ys) / len(ys); box = max(3, rnd(size * 0.011)); n = len(along)
        sm = np.array([np.mean([along[min(n - 1, max(0, k))] for k in range(i - (box >> 1), i - (box >> 1) + box)]) for i in range(n)]); return sm.std() / sm.mean()
    allof = lambda a, b: np.concatenate([ll(y) for y in range(line(b), line(a) + 1)])
    cuffsd = np.mean([ll(y).std() for y in range(line(0.12), line(0.08) + 1)])
    dark, darksd = min(((np.median(ll(y)), ll(y).std()) for y in range(line(0.2), line(0.191) + 1)), key=lambda q: q[0])
    dk2, dv = min(((np.median(ll(y)), 1 - (y - yTop + 0.5) / size) for y in range(line(0.21), line(0.186) + 1)), key=lambda q: q[0])
    face = np.median(allof(0.1925, 0.1955)); cuff = np.median(allof(0.08, 0.12))
    print('%s %s: patches %.3f (0.035 at most); ribs %.2f (0.6 at most); shade %.2f (0.5 to 0.74); darkest at v %.4f (0.196 to 0.204); face %.2f of the cuff (0.85 at least)' % (d.split('/')[-1], tier, patches(0.185, 0.191), darksd / cuffsd, dark / np.median(allof(0.215, 0.25)), dv, face / cuff))
