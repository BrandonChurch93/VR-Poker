# SCRATCH slits.py <still> <all painted> <teeth painted> <box> <name>: the dark slit columns inside the lit row, ka7's way (b. of his s53 answer): lit column = 3 or more
# px over lum 105 with saturation under 0.42 in the tooth band inside the paint's opening; a slit = a run of columns between the row's two ends that are not lit.
# Also: columns where the lit px number under half of the row's median (thin slivers).
import sys, numpy as np
from PIL import Image
x0, y0, x1, y1 = map(int, sys.argv[4].split(','))
cut = lambda p: np.asarray(Image.open(p).convert('RGB')).astype(float)[y0:y1, x0:x1]
a = cut(sys.argv[1]); d = lambda p: np.abs(cut(p) - a).max(2) > 40
op, te = d(sys.argv[2]), d(sys.argv[3]); lum = a @ np.array([0.299, 0.587, 0.114]); mx, mn = a.max(2), a.min(2); sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1), 0)
tw = te.sum(1); band = np.nonzero(tw >= 0.5 * tw.max())[0]; b0, b1 = band.min(), band.max()
lit = (lum > 105) & (sat < 0.42) & op; lit[:b0] = False; lit[b1 + 1:] = False; n = lit.sum(0); cols = np.nonzero(n >= 3)[0]; l, r = cols.min(), cols.max(); med = np.median(n[l:r + 1])
def runs(mask):
    o = []; s = None
    for x in range(l, r + 2):
        on = x <= r and mask[x]
        if on and s is None: s = x
        if not on and s is not None: o.append(f"{s}" if s == x - 1 else f"{s}-{x-1}"); s = None
    return o
sl = runs(n < 3); th = runs((n >= 3) & (n < 0.5 * med))
print(f"{sys.argv[5]}: lit row x {l}-{r}, median lit px a column {int(med)}; slits {len(sl)}: x {', '.join(sl) or 'none'} ({int((n[l:r+1] < 3).sum())} columns); thin columns (under half the median) {len(th)} runs: x {', '.join(th) or 'none'}")
