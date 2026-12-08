import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
x0, y0, x1, y1 = map(int, sys.argv[2].split(','))
rgb = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)[y0:y1, x0:x1]
lum = 0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2]; h, w = lum.shape
lab, n = ndi.label(lum < 48); mid = np.zeros_like(lab, bool); mid[h // 4:3 * h // 4, w // 4:3 * w // 4] = True
best = max(range(1, n + 1), key=lambda i: ((lab == i) & mid).sum()); m = lab == best
ys, xs = np.nonzero(m); print(sys.argv[3], 'piece x %d-%d y %d-%d' % (xs.min(), xs.max(), ys.min(), ys.max()), 'lum centiles 5,25,50,75,95:', np.round(np.percentile(lum[m], [5, 25, 50, 75, 95])).astype(int))
# mean lum of the piece by thirds across and by halves down
for nm, sel in (('left third', xs < xs.min() + (xs.max() - xs.min()) / 3), ('middle third', (xs >= xs.min() + (xs.max() - xs.min()) / 3) & (xs <= xs.min() + 2 * (xs.max() - xs.min()) / 3)), ('right third', xs > xs.min() + 2 * (xs.max() - xs.min()) / 3)):
    print('   %s: %d px, median lum %.0f' % (nm, sel.sum(), np.median(lum[ys[sel], xs[sel]])), end=';')
print()
