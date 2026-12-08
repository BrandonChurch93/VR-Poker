# dark_mo2.py <png> <box> <name>: mo2's measure on s51, as mo2 wrote it: "the largest piece inside the mouth with brightness under 48 (and, second
# figure, under 64); the part of it within 8 levels of its middle value". Brightness 0.299 r + 0.587 g + 0.114 b; the middle value is the median;
# "inside the mouth" is taken as the largest joined piece that reaches the middle half of the cell. Scratch.
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
x0, y0, x1, y1 = map(int, sys.argv[2].split(','))
rgb = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)[y0:y1, x0:x1]
lum = 0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2]; h, w = lum.shape
out = []
for thr in (48, 64):
    lab, n = ndi.label(lum < thr)
    mid = np.zeros_like(lab, bool); mid[h // 4:3 * h // 4, w // 4:3 * w // 4] = True
    best = max(range(1, n + 1), key=lambda i: ((lab == i) & mid).sum()); m = lab == best
    v = lum[m]; med = np.median(v); out.append((int(m.sum()), med, 100.0 * (np.abs(v - med) <= 8).mean(), tuple(int(round(c)) for c in rgb[m].mean(0))))
print('%s: under 48: %d px, middle %.0f, %.0f percent within 8, mean colour %s; under 64: %d px, middle %.0f, %.0f percent' % (sys.argv[3], out[0][0], out[0][1], out[0][2], out[0][3], out[1][0], out[1][1], out[1][2]))
