#!/usr/bin/env python3
"""openeye.py <plain still> <part mask's still> <eyes' box x0,y0,x1,y1> <mouth's box x0,y0,x1,y1> [name]: B2483 (4), how tall the mouth stands open against the eye distance, for the
faces' owner. The opening: per column of the part mask's still, from the highest to the lowest px of the mouth's inside (the parts' unlit colours: upper row,
lower row, tongue, hollow); the tallest column. The eye distance: in the plain still, inside the box named, the px under lum 40 (the pupils) of the box's left
half and of its right half; the distance between the two centres (each half's largest dark piece). One line."""
import sys, numpy as np
from PIL import Image
p = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(float) @ np.array([.299, .587, .114]); m = np.array(Image.open(sys.argv[2]).convert('RGB')).astype(float)
x0, y0, x1, y1 = map(int, sys.argv[3].split(',')); mx0, my0, mx1, my1 = map(int, sys.argv[4].split(',')); name = sys.argv[5] if len(sys.argv) > 5 else sys.argv[1]
from scipy import ndimage
import os; TH = float(os.environ.get("OE_TH", "40")); a = np.zeros(m.shape[:2], bool)
for c in ((255, 15, 19), (156, 221, 86), (242, 219, 102), (239, 219, 219)): a |= np.linalg.norm(m - np.array(c, float), axis=2) < 14
b = np.zeros_like(a); b[my0:my1, mx0:mx1] = True; a &= b      # the hollow's unlit colour is near the eye's white: the mouth's box keeps the eyes out
h = np.zeros(a.shape[1], int)
for x in np.nonzero(a.sum(axis=0) >= 3)[0]:
    ys = np.nonzero(a[:, x])[0]; h[x] = ys[-1] - ys[0] + 1
xm = (x0 + x1) // 2; cs = []
for xa, xb in ((x0, xm), (xm, x1)):
    d = p[y0:y1, xa:xb] < TH; l, k = ndimage.label(d); d = l == 1 + int(np.argmax(ndimage.sum(d, l, range(1, k + 1)))); ys, xs = np.nonzero(d); cs.append((xa + xs.mean(), y0 + ys.mean(), len(xs)))
e = float(np.hypot(cs[1][0] - cs[0][0], cs[1][1] - cs[0][1]))
print(f"OPEN {name}: the opening's tallest column {int(h.max())} px at x {int(h.argmax())} (its width {int((h > 0).sum())} px); pupils at ({cs[0][0]:.0f}, {cs[0][1]:.0f}; {cs[0][2]} px) and ({cs[1][0]:.0f}, {cs[1][1]:.0f}; {cs[1][2]} px), eye distance {e:.0f} px; OPENING OVER EYE DISTANCE {h.max() / e:.2f}")
