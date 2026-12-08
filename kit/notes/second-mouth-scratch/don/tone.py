# Median tones in a 1080 px "front" still of Donnie at the laugh (the counter of Report 17): tone.py <png> <name>
import sys, numpy as np
from PIL import Image
L = lambda a: 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
im = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)
def med(y0, y1, x0, x1, mask=None):
    r = im[y0:y1, x0:x1]; m = np.ones(r.shape[:2], bool) if mask is None else mask(r)
    return (np.median(r[m], axis=0).round().astype(int).tolist(), round(float(np.median(L(r[m]))), 1), int(m.sum())) if m.any() else (None, float('nan'), 0)
tooth = lambda r: (r.max(2) > 110) & ((r.max(2) - r.min(2)) / np.maximum(r.max(2), 1) < 0.45) & (r[..., 2] > 70)
skin = med(820, 880, 640, 760); up = med(630, 668, 640, 850, tooth); lo = med(732, 768, 712, 814, tooth)
ins = med(672, 728, 660, 840, lambda r: r.max(2) < 90); tg = med(700, 760, 650, 830, lambda r: (r[..., 0] > 110) & (r[..., 0] - r[..., 1] > 50) & (r[..., 1] < 140))
print(sys.argv[2], '| chin skin', skin[0], 'lum', skin[1], '| upper teeth', up[0], 'lum', up[1], 'px', up[2], 'over skin', round(up[1] / skin[1], 2), '| lower teeth', lo[0], 'lum', lo[1], 'over skin', round(lo[1] / skin[1], 2), '| green over red: skin', round(skin[0][1] / skin[0][0], 2), 'upper', round(up[0][1] / up[0][0], 2), '| blue over red: skin', round(skin[0][2] / skin[0][0], 2), 'upper', round(up[0][2] / up[0][0], 2), '| inside lum', ins[1], '| tongue lum', tg[1], 'px', tg[2])
