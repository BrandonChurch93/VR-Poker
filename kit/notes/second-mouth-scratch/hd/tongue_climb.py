# tongue_climb.py <still> <painted still> <unpainted still of the painted head> <box> <name>: the tongue's shade from back to front as the readers
# of s51 told it. Field = px the paint changed by over 40. In the middle 21 columns of the field: the mean colour of the 3 px rows at the field's top
# (the back) and of the 3 at its foot (the front), the lum at each quarter of the way down, and the largest one-px step of lum down each column
# INSIDE the field (median and greatest over the columns). Lum 0.2126 r + 0.7152 g + 0.0722 b, as tongue_edge_rows.py. Scratch.
import sys, numpy as np
from PIL import Image
x0, y0, x1, y1 = map(int, sys.argv[4].split(','))
W = np.array([0.2126, 0.7152, 0.0722])
cut = lambda p: np.asarray(Image.open(p).convert('RGB')).astype(float)[y0:y1, x0:x1]
rgb = cut(sys.argv[1]); a = rgb @ W; m = np.abs(cut(sys.argv[2]) - cut(sys.argv[3])).max(2) > 40
ys, xs = np.nonzero(m); cx = int(round(np.median(xs))); back, front, steps, q = [], [], [], []
for x in range(cx - 10, cx + 11):
    col = np.nonzero(m[:, x])[0]
    if len(col) < 8: continue
    t, f = col.min(), col.max(); back.append(rgb[t:t + 3, x].mean(0)); front.append(rgb[f - 2:f + 1, x].mean(0))
    steps.append(np.abs(np.diff(a[t:f + 1, x])).max()); q.append([a[int(round(t + k * (f - t) / 4)), x] for k in range(5)])
b, f = np.mean(back, 0), np.mean(front, 0)
print('%s: back %d %d %d, front %d %d %d; lum down the field at 0, 1/4, 1/2, 3/4, 1: %s; largest one-px step inside the field median %.0f, greatest %.0f; field rows %d-%d' % (
    sys.argv[5], *np.round(b), *np.round(f), ' '.join('%.0f' % v for v in np.mean(q, 0)), np.median(steps), max(steps), ys.min(), ys.max()))
