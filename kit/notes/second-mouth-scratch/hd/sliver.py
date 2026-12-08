# sliver.py <still> <painted still> <unpainted still of the painted head> <box> <name>: the dark line under the tongue's front (mo2 on s51: "a thin
# black sliver ... between its front and the lower teeth"). Field = px the paint changed by over 40. For each px column of the field's middle
# 80 percent: px with lum under 45 from 3 px inside the field's foot to 12 px under it. Told: columns with any, of how many; median and greatest run.
import sys, numpy as np
from PIL import Image
x0, y0, x1, y1 = map(int, sys.argv[4].split(',')); W = np.array([0.2126, 0.7152, 0.0722])
cut = lambda p: np.asarray(Image.open(p).convert('RGB')).astype(float)[y0:y1, x0:x1]
a = cut(sys.argv[1]) @ W; m = np.abs(cut(sys.argv[2]) - cut(sys.argv[3])).max(2) > 40
xs = np.nonzero(m.any(0))[0]; lo, hi = xs.min(), xs.max(); pad = int(round(0.1 * (hi - lo))); dk = []
for x in range(lo + pad, hi - pad + 1):
    col = np.nonzero(m[:, x])[0]
    if len(col) < 4: continue
    f = col.max(); dk.append(int((a[f - 3:f + 13, x] < 45).sum()))
print('%s: columns with dark px at the tongue\'s foot %d of %d; run median %d, greatest %d' % (sys.argv[5], sum(d > 0 for d in dk), len(dk), np.median(dk), max(dk)))
