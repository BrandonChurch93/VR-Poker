#!/usr/bin/env python3
"""inside_rgb.py <picture> <x0,y0,x1,y1> <name>: in the cell, the opening is the largest joined field of px of lum under 60; in the columns of
the middle third of that field, from its first dark px down to its last, px of lum over 140 whose channels stand within 75 of one
another are teeth and the rest is the inside (hollow, tongue, gum). The inside is told as three channels (sRGB): its median, the
darkest third's median and the lightest third's by lum, red over green, the share of its px over lum 60, and the px rows of the span at
the median. Prints; judges nothing."""
import sys, numpy as np
from PIL import Image
from scipy.ndimage import label
im = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float); x0, y0, x1, y1 = map(int, sys.argv[2].split(',')); c = im[y0:y1, x0:x1]
W = np.array([0.2126, 0.7152, 0.0722]); lum = c @ W
lab, n = label(lum < 60); sizes = np.bincount(lab.ravel()); sizes[0] = 0
# the field nearest the cell's middle among the three largest
cand = np.argsort(sizes)[-3:]; H, Wd = lum.shape
best = min((k for k in cand if sizes[k] > 200), key=lambda k: abs(np.nonzero(lab == k)[1].mean() - Wd / 2) + abs(np.nonzero(lab == k)[0].mean() - H * 0.45))
f = lab == best; cols = np.nonzero(f.any(0))[0]; a, b = cols.min(), cols.max(); third = (b - a) / 3
tooth = (lum > 140) & (c.max(2) - c.min(2) < 75)
px = []; span = []; tt = 0
for x in range(int(a + third), int(b - third) + 1):
    ys = np.nonzero(f[:, x])[0]
    if not len(ys): continue
    s = slice(ys.min(), ys.max() + 1); span.append(ys.max() + 1 - ys.min()); keep = ~tooth[s, x]; px.append(c[s, x][keep]); tt += int((~keep).sum())
px = np.concatenate(px); L = px @ W; o = np.argsort(L); n3 = len(o) // 3
def t(sel): m = np.median(px[sel], axis=0); return 'RGB %3.0f %3.0f %3.0f, r/g %.2f, lum %5.1f' % (m[0], m[1], m[2], m[0] / max(m[1], 1), m @ W)
print('%s: opening x %d..%d, y %d..%d; middle third: span %d px rows at the median; inside %d px, teeth %d px | inside median: %s | darkest third: %s | lightest third: %s | share of the inside over lum 60: %.2f' % (sys.argv[3], a, b, np.nonzero(f.any(1))[0].min(), np.nonzero(f.any(1))[0].max(), int(np.median(span)), len(px), tt, t(o), t(o[:n3]), t(o[-n3:]), (L > 60).mean()))
