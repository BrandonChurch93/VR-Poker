#!/usr/bin/env python3
"""SCRATCH rowrule.py <lit.png> <mask.png> <parts.png> <out.png>: the page row's own rule (tests/world.donnie.mouthpage.test.ts lines 327 to 355) on a still, its mask and its parts' picture:
tooth = the mask over Lum 127; a column's top = its first tooth px (in the upper half of the outline); the dark over the tops = the px under Lum 70 going up from the px over the
first tooth px at Lum 90 or more; above the outline = the same from the px over the top. Each dark px named by the parts' picture."""
import sys, numpy as np
from PIL import Image
lit, mask, parts, out = sys.argv[1:5]
A = np.asarray(Image.open(lit).convert('RGB')).astype(float); M = np.asarray(Image.open(mask).convert('RGB')).astype(float); P = np.asarray(Image.open(parts).convert('RGB')).astype(int)
lum = lambda d: 0.2126 * d[..., 0] + 0.7152 * d[..., 1] + 0.0722 * d[..., 2]
L = lum(A); T = lum(M) > 127; X0, Y0, X1, Y1 = 642, 443, 962, 661
ys = np.where(T[Y0:Y1, X0:X1].any(1))[0]; yMid = (Y0 + ys[0] + Y0 + ys[-1]) >> 1
code = (P[..., 0] > 127) * 4 + (P[..., 1] > 127) * 2 + (P[..., 2] > 127) * 1
NAMES = {0: 'no draw of his head', 1: 'hollow', 2: 'gums', 3: 'lower teeth', 4: 'tongue', 5: 'another draw of his head', 6: 'upper teeth (the parts\' picture)', 7: 'skin'}
def who(y, x):
    r, g, b = P[y, x]
    if g > r + 40 and g > b + 40: return 'gum'   # the page's grade draws the gums' green as about 150, 212, 88: over 127 in red too
    return NAMES[int(code[y, x])]
over = np.zeros(L.shape, bool); above = np.zeros(L.shape, bool); cols = 0; tallest = 0; dcols = 0; outline = 0
for x in range(X0, X1):
    t = np.where(T[Y0:Y1, x])[0]
    if not len(t) or Y0 + t[0] > yMid: continue
    top = Y0 + t[0]; end = top
    while end + 1 < Y1 and T[end + 1, x]: end += 1
    cols += 1; outline += end - top + 1; frm = end + 1
    for y in range(top, end + 1):
        if L[y, x] >= 90: frm = y; break
    y = frm - 1; n = 0
    while y > 0 and L[y, x] < 70: over[y, x] = True; n += 1; y -= 1
    tallest = max(tallest, n); dcols += 1 if n else 0
    y = top - 1
    while y > 0 and L[y, x] < 70: above[y, x] = True; y -= 1
def said(m):
    c = {}
    for y, x in zip(*np.where(m)): c[who(y, x)] = c.get(who(y, x), 0) + 1
    return '%d px: ' % m.sum() + ', '.join('%s %d' % kv for kv in sorted(c.items(), key=lambda kv: -kv[1]))
print('%s: outline %d px in %d columns' % (lit.split('/')[-1], outline, cols))
print(' the dark over the tooth tops, the row\'s own count: %d px in %d columns, the tallest run %d px' % (over.sum(), dcols, tallest))
print('  by draw: ' + said(over)); ys_, xs_ = np.where(over); print('  on x %d to %d, y %d to %d of the box' % (xs_.min() - X0, xs_.max() - X0, ys_.min() - Y0, ys_.max() - Y0))
print(' above the outline\'s own top: ' + said(above))
print(' in the outline itself (tooth px of the mask that are dark, over the first lit px): ' + said(over & T))
runs = over[Y0:Y1, X0:X1].sum(0); print(' run by column, px: ' + ' '.join(str(int(v)) for v in runs[runs > 0]))
w, h = X1 - X0, Y1 - Y0; sheet = np.full((h, w * 3 + 12, 3), 128, np.uint8)
sheet[:, :w] = A[Y0:Y1, X0:X1].astype(np.uint8); sheet[:, w + 6:2 * w + 6] = P[Y0:Y1, X0:X1].astype(np.uint8)
third = np.full((h, w, 3), 90, np.uint8); Tb = T[Y0:Y1, X0:X1].copy(); Tb[yMid - Y0 + 40:] = False; third[Tb] = (40, 40, 40); o = over[Y0:Y1, X0:X1]; third[o] = (255, 255, 255); third[o & T[Y0:Y1, X0:X1]] = (255, 255, 0); sheet[:, 2 * w + 12:] = third
Image.fromarray(sheet).save(out); print(' sheet %s %d x %d' % (out, sheet.shape[1], sheet.shape[0]))
