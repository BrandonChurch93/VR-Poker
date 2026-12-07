#!/usr/bin/env python3
"""f2rows.py [out jpg]: the copy of F2's laughing mouth (the crop x 1650 to 1940, y 480 to 647 of /tmp/apcopy/F2.png, a copy of references/approved/F2.png):
its upper and lower teeth by colour (lum over 95, the px's saturation under 0.35, inside the mouth's box x 60 to 235, y 50 to 125 of the crop, the toothpick's
columns from x 195 on left out of the lower row, specks under 40 px out; a first reading at lum over 125 and saturation under 0.30 lost the upper teeth's
shaded tops under the lip and gave 11 px for a row that a column's lum shows 15 to 16 px tall); the row that stands higher is the upper row. Per column where both rows show: the px of each; the strip's height is the median. B2483 (3)'s
number from the copy: the lower row's seen height over the upper row's."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
c = np.array(Image.open('/tmp/apcopy/F2.png').convert('RGB').crop((1650, 480, 1940, 647))).astype(float)
lum = c @ np.array([.299, .587, .114]); sat = (c.max(axis=2) - c.min(axis=2)) / np.maximum(c.max(axis=2), 1)
t = (lum > 95) & (sat < 0.35); box = np.zeros_like(t); box[50:125, 60:235] = True; t &= box
lab, n = ndimage.label(t); keep = np.zeros_like(t)
for i in range(1, n + 1):
    if (lab == i).sum() >= 40: keep |= lab == i
ys = np.nonzero(keep)[0]; cut = None
rowsum = keep.sum(axis=1); mid = [y for y in range(ys.min(), ys.max()) if rowsum[y] == 0]; cut = mid[len(mid) // 2] if mid else (ys.min() + ys.max()) // 2
up, lo = keep.copy(), keep.copy(); up[cut:] = False; lo[:cut] = False; lo[:, 195:] = False
def biggest(a):
    l, k = ndimage.label(a); return l == 1 + int(np.argmax(ndimage.sum(a, l, range(1, k + 1))))
up, lo = biggest(up), biggest(lo)     # skin of the same colour beside the mouth is left out: each row is its largest joined piece
cu, cl = up.sum(axis=0), lo.sum(axis=0); both = (cu > 0) & (cl > 0)
print(f"F2 copy, laughing mouth: upper row {int(up.sum())} px, columns {int((cu > 0).sum())}, median height {np.median(cu[cu > 0]):.1f} px; lower row {int(lo.sum())} px, columns {int((cl > 0).sum())}, median height {np.median(cl[cl > 0]):.1f} px; over the {int(both.sum())} columns where both show: upper {np.median(cu[both]):.1f}, lower {np.median(cl[both]):.1f}, LOWER OVER UPPER {np.median(cl[both]) / np.median(cu[both]):.2f}; the rows are split at y {cut} of the crop")
if len(sys.argv) > 1:
    o = c.copy(); o[up] = [255, 0, 0]; o[lo] = [0, 255, 0]; Image.fromarray(np.hstack([c, o]).astype(np.uint8)).resize((290 * 2 * 3, 167 * 3)).save(sys.argv[1], quality=88)
