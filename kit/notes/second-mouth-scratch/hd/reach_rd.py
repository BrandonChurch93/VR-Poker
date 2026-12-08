# SCRATCH reach_rd.py <still> <all parts painted> <upper teeth painted> <box> <name>: B2790 (1), nearer the readers' way than reach_lum.py:
# the opening is NOT the paint's mask but read off the still as ka7 does: in the tooth band, from the lit row outward, the columns whose median lum in the
# band stays under 70 (dark); the opening ends where the lip (median lum 70 or more, and no px of the paint's opening in the band) begins, or 40 px out at the most.
# Tooth band = px rows where the painted upper teeth are at least half as wide as on their widest row. Lit column = 3 or more px over lum 105 with
# saturation under 0.42 in the band, inside the paint's opening.
import sys, numpy as np
from PIL import Image
x0, y0, x1, y1 = map(int, sys.argv[4].split(','))
cut = lambda p: np.asarray(Image.open(p).convert('RGB')).astype(float)[y0:y1, x0:x1]
a = cut(sys.argv[1]); d = lambda p: np.abs(cut(p) - a).max(2) > 40
op, te = d(sys.argv[2]), d(sys.argv[3]); lum = a @ np.array([0.299, 0.587, 0.114]); mx, mn = a.max(2), a.min(2); sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1), 0)
g = op.copy()
tw = te.sum(1); band = np.nonzero(tw >= 0.5 * tw.max())[0]; b0, b1 = band.min(), band.max()
lit = (lum > 105) & (sat < 0.42) & g; lit[:b0] = False; lit[b1 + 1:] = False; cols = np.nonzero(lit.sum(0) >= 3)[0]; lx0, lx1 = int(cols.min()), int(cols.max()); span = lx1 - lx0 + 1
med = np.median(lum[b0:b1 + 1], axis=0); opb = op[b0:b1 + 1].any(0)
l = lx0
while l - 1 >= 0 and lx0 - (l - 1) <= 40 and (med[l - 1] < 70 or opb[l - 1]): l -= 1
r = lx1
while r + 1 < len(med) and (r + 1) - lx1 <= 40 and (med[r + 1] < 70 or opb[r + 1]): r += 1
ow = r - l + 1; pc = np.nonzero(op.any(0))[0]
top = []
for x in cols:
    oc = np.nonzero(op[:, x])[0]; lc = np.nonzero(lit[:, x])[0]
    if len(oc) and len(lc): top.append(int(lc.min() - oc.min()))
print(f"{sys.argv[5]}: opening read off the still x {l}-{r} ({ow} px; the paint's x {pc.min()}-{pc.max()}); band y {b0}-{b1}; lit teeth x {lx0}-{lx1} ({span} px), reach {span/ow:.2f}; dark left {lx0-l} px ({(lx0-l)/ow:.2f}), right {r-lx1} px ({(r-lx1)/ow:.2f}); "
      f"band over the teeth (paint's top to first lit px) median {int(np.median(top))} px, greatest {max(top)}, columns with 2 px or more {sum(1 for t in top if t >= 2)} of {len(top)}")
