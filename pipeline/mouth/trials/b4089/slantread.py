#!/usr/bin/env python3
"""slantread.py <sheet m288 png>: B4089 (a). On sheet m288's cells, by reader ty8's own masks and boxes (tooth px in A and B: hue 18 to 50 degrees, S <= 0.50,
V >= 80; in R: S <= 0.44 and V >= 60 for the upper row in its box, S <= 0.30 and V >= 140 for the strip in its box), the slant of a line fitted through the
column middles of the upper row and of the lower strip (degrees, + = falling to the picture's right), and the strip's slant over its own upper row's."""
import sys, numpy as np, colorsys
from PIL import Image
im = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float) / 255
def hsv(a):
    mx = a.max(2); mn = a.min(2); v = mx; s = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-9), 0); d = np.maximum(mx - mn, 1e-9)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    return h, s, v * 255
def slant(mask, minh=1):
    cols = np.nonzero(mask.sum(0) >= minh)[0]; ys = np.arange(mask.shape[0])[:, None]
    mid = np.array([(ys[:, 0][mask[:, c]]).mean() for c in cols]); low = np.array([(ys[:, 0][mask[:, c]]).max() for c in cols]); top = np.array([(ys[:, 0][mask[:, c]]).min() for c in cols])
    f = lambda y: float(np.degrees(np.arctan(np.polyfit(cols, y, 1)[0])))
    return f(mid), f(low), f(top), cols.min(), cols.max(), int(mask.sum())
rows = [44, 326, 608, 890]
cells = {'R': (63, 561), 'A': (656, 600), 'B': (1268, 600)}
boxU = {1: (135, 440, 50, 125), 2: (85, 400, 50, 125), 3: (120, 440, 45, 125), 4: (70, 400, 45, 125)}; boxL = {1: (140, 440, 128, 192), 2: (100, 400, 128, 192), 3: (140, 440, 125, 190), 4: (100, 400, 125, 190)}
for r in (1, 2, 3, 4):
    for c in ('R', 'A', 'B'):
        if c == 'R' and r > 1: continue
        x0, w = cells[c]; cell = im[rows[r - 1]:rows[r - 1] + 270, x0:x0 + w]; h, s, v = hsv(cell)
        if c == 'R':
            mu = np.zeros(s.shape, bool); mu[50:115, 190:561] = ((s <= 0.44) & (v >= 60))[50:115, 190:561]; ml = np.zeros(s.shape, bool); ml[150:187, 280:521] = ((s <= 0.30) & (v >= 140))[150:187, 280:521]
        else:
            t = (h >= 18) & (h <= 50) & (s <= 0.50) & (v >= 80); a, b, y0, y1 = boxU[r]; mu = np.zeros(s.shape, bool); mu[y0:y1 + 1, a:b + 1] = t[y0:y1 + 1, a:b + 1]
            a, b, y0, y1 = boxL[r]; ml = np.zeros(s.shape, bool); ml[y0:y1 + 1, a:b + 1] = t[y0:y1 + 1, a:b + 1]
        U = slant(mu, 8); L = slant(ml, 3) if ml.sum() > 300 else None
        print(f"row {r} {c}: upper row {U[5]} px, x {U[3]} to {U[4]}: middle line {U[0]:+.1f}, lower edge {U[1]:+.1f}, top edge {U[2]:+.1f} deg" + (f"; strip {L[5]} px, x {L[3]} to {L[4]}: middle {L[0]:+.1f}, top {L[2]:+.1f}, foot {L[1]:+.1f} deg; strip's middle over the upper row's middle {L[0] - U[0]:+.1f}, over its lower edge {L[0] - U[1]:+.1f}" if L else "; no strip"))
