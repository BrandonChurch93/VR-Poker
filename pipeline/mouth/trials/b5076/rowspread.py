"""B5076: the spread of a row's Lum, beside its median. The copy of F2 by lowertop.py's tooth rule (Lum 110 or more, S under 0.32, R - G under 45; the joined
pieces; the lower row is the piece in its box 1746,578,1826,602; the upper row is the largest piece wholly inside the box 1730,536,1878,568, both boxes set by
hand; a first run of this file took a piece of lit skin over the lip, 1,658 px at y 490 to 534, for the upper row and was thrown away); the stills by the
parts' still (pure paint).
usage: rowspread.py (run from /tmp/mouth-proof/vparts)"""
import numpy as np
from PIL import Image
from scipy.ndimage import label
def lum(a): return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
def say(n, a, m):
    v = lum(a)[m]; r = a[m].mean(0)
    print(f"{n}: px {int(m.sum())}; Lum 10th, 25th, median, 75th, 90th percentile: {np.percentile(v, 10):.1f}, {np.percentile(v, 25):.1f}, {np.median(v):.1f}, {np.percentile(v, 75):.1f}, {np.percentile(v, 90):.1f}; mean RGB [{r[0]:.0f}, {r[1]:.0f}, {r[2]:.0f}]; R over B {r[0] / r[2]:.3f}")
c = np.array(Image.open('/tmp/apcopy/F2.png').convert('RGB')).astype(float); x0, y0, x1, y1 = 1650, 480, 1940, 648; a = c[y0:y1, x0:x1]
mx, mn = a.max(2), a.min(2); t = (lum(a) >= 110) & ((mx - mn) / np.maximum(mx, 1) < 0.32) & (a[..., 0] - a[..., 1] < 45)
lab, n = label(t, structure=np.ones((3, 3))); sizes = np.bincount(lab.ravel()); sizes[0] = 0
lowbox = np.zeros_like(t); lowbox[578 - y0:602 - y0, 1746 - x0:1826 - x0] = True
lowl = np.bincount(lab[lowbox & t]).argmax() if (lowbox & t).any() else 0
low = (lab == lowl) & lowbox; up = None
for k in np.argsort(-sizes)[:6]:
    ys = np.nonzero(lab == k)[0]
    xs = np.nonzero(lab == k)[1]
    if k and ys.min() >= 536 - y0 and ys.max() < 568 - y0 and xs.min() >= 1730 - x0 and xs.max() < 1878 - x0: up = lab == k; break
say("the copy of F2, upper row", a, up); say("the copy of F2, lower row (in its box)", a, low)
PU, PL = np.array((255, 15, 19)), np.array((156, 221, 86))
for l in ('vt82n', 'vt86'):
    for s in ('vince_film_seat6_laugh', 'vince_rough_seat6_laugh'):
        a = np.array(Image.open(f'{l}/{s}.png').convert('RGB')).astype(float); M = np.array(Image.open(f'{l}/{s}.parts.png').convert('RGB')).astype(int)
        say(f"{l} {s}, upper row", a, np.abs(M - PU).max(2) < 14); say(f"{l} {s}, lower row", a, np.abs(M - PL).max(2) < 14)
