# one_tone.py <png> <box> <name>: the share of the mouth's inside that stands within 8 levels of one lum (ka7's count on s50, read my own way).
# A: the dark alone (lum under 60, the largest joined field near the cell's middle). B: the dark and whatever it encloses that is not tooth
# (the field's holes and the px between it and the lower teeth: the tongue), i.e. the filled field less px of lum over 140 with channels
# within 75 of one another. The share is the largest count of px in any window of 17 levels (one lum, 8 either side) over the px of the inside. Scratch.
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
x0, y0, x1, y1 = map(int, sys.argv[2].split(','))
rgb = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)[y0:y1, x0:x1]
lum = 0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2]
lab, n = ndi.label(lum < 60); h, w = lum.shape
best = max(range(1, n + 1), key=lambda i: ((lab == i) & (np.abs(np.arange(w)[None, :] - w / 2) < w / 4) & (np.abs(np.arange(h)[:, None] - h / 2) < h / 4)).sum())
dark = lab == best
def share(mask):
    v = np.round(lum[mask]).astype(int); hist = np.bincount(v, minlength=256); win = np.convolve(hist, np.ones(17), 'valid'); k = int(win.argmax())
    return 100.0 * win.max() / len(v), k + 8, len(v)
tooth = (lum > 140) & ((rgb.max(2) - rgb.min(2)) < 75)
# B: every column from the dark's first px down to its last px or the last non-tooth px before the lower teeth
fill = np.zeros_like(dark)
for x in range(w):
    ys = np.nonzero(dark[:, x])[0]
    if len(ys) == 0: continue
    y = ys.max()
    while y + 1 < h and not tooth[y + 1, x] and lum[y + 1, x] < 150 and y - ys.max() < 30: y += 1
    fill[ys.min():y + 1, x] = True
fill &= ~tooth
a = share(dark); b = share(fill)
print('%s: A the dark alone %d px, %.0f percent within 8 of lum %d; B the dark and the tongue %d px, %.0f percent within 8 of lum %d' % (sys.argv[3], a[2], a[0], a[1], b[2], b[0], b[1]))
