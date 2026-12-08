#!/usr/bin/env python3
"""between_rgb.py <picture> <x0,y0,x1,y1> <name>: in the cell, the px between the two rows of teeth in the columns of the middle third of the
upper row: teeth are px of lum over 150 whose channels stand within 70 of one another; by column the upper row is the first run of 5 or
more such px from the top, the lower row the last; the px between them are told as three channels (sRGB): the median, the darkest
third's median and the lightest third's median by lum, red over green, and how many px rows stand between. Prints; judges nothing."""
import sys, numpy as np
from PIL import Image
im = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float); x0, y0, x1, y1 = map(int, sys.argv[2].split(',')); c = im[y0:y1, x0:x1]
W = np.array([0.2126, 0.7152, 0.0722]); lum = c @ W; tooth = (lum > 150) & (c.max(2) - c.min(2) < 70)
def runs(col):
    out = []; s = None
    for y, v in enumerate(col):
        if v and s is None: s = y
        if not v and s is not None:
            if y - s >= 5: out.append((s, y))
            s = None
    if s is not None and len(col) - s >= 5: out.append((s, len(col)))
    return out
R = {x: runs(tooth[:, x]) for x in range(c.shape[1])}
two = [x for x in R if len(R[x]) >= 2]
up = [x for x in R if len(R[x]) >= 1]
a, b = min(two), max(two); third = (b - a) / 3; mid = [x for x in two if a + third <= x <= b - third]
px = []; rows = []
for x in mid:
    u, l = R[x][0], R[x][-1]; px.append(c[u[1]:l[0], x]); rows.append(l[0] - u[1])
px = np.concatenate(px); L = px @ W; o = np.argsort(L); n = len(o) // 3
def t(sel): m = np.median(px[sel], axis=0); return 'RGB %3.0f %3.0f %3.0f, red over green %.2f, lum %5.1f' % (m[0], m[1], m[2], m[0] / max(m[1], 1), m @ W)
print('%s: columns with both rows %d..%d, middle third %d columns, %d px rows between at the median, %d px | all: %s | darkest third: %s | lightest third: %s' % (sys.argv[3], a, b, len(mid), int(np.median(rows)), len(px), t(o), t(o[:n]), t(o[-n:])))
