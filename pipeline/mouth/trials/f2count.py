#!/usr/bin/env python3
"""f2count.py: B3395 (1), the copy's side of the count: on a /tmp copy of F2 (/tmp/apcopy/F2.png, crop x 1650 to 1940, y 480 to 648) the upper teeth by
f2rows.py's rule (lum over 95, saturation under 0.35, the largest piece), then the lines between teeth: columns where the row's mean Lum dips 5 or more under
both neighbours 3 px away (the dark line between two teeth), nearest dips merged. Printed: the row's columns, the dips, each tooth's width in px of the copy,
the front pair (the two widest teeth next to each other), the place of its middle in the row, the row's width in front pairs, teeth left and right of it."""
import numpy as np
from PIL import Image
from scipy import ndimage
A = np.array(Image.open('/tmp/apcopy/F2.png').convert('RGB').crop((1650, 480, 1940, 648))).astype(float); L = A @ np.array([.299, .587, .114])
sat = (A.max(2) - A.min(2)) / np.maximum(1, A.max(2)); m = (L > 95) & (sat < 0.35); box = np.zeros(m.shape, bool); box[50:125, 60:235] = True; m &= box
lab, n = ndimage.label(m); best = None
for i in range(1, n + 1):
    ys, xs = np.nonzero(lab == i)
    if best is None or len(ys) > best[0]: best = (len(ys), i)  # the largest piece is the upper row (1,762 px; a lip's highlight of 236 px stands higher)
up = lab == best[1]; cols = np.nonzero(up.any(0))[0]; x0, x1 = cols.min(), cols.max()
prof = np.array([L[up[:, x], x].mean() if up[:, x].any() else 0 for x in range(x0, x1 + 1)]); ht = np.array([up[:, x].sum() for x in range(x0, x1 + 1)])
dips = [i for i in range(3, len(prof) - 3) if prof[i] <= prof[i - 3] - 5 and prof[i] <= prof[i + 3] - 5 and prof[i] == prof[max(0, i - 3):i + 4].min()]
md = []
for d in dips:
    if md and d - md[-1] < 5: continue
    md.append(d)
edges = [0] + md + [len(prof)]; w = np.diff(edges); k = int(np.argmax(w[:-1] + w[1:])); fp0, fp1 = edges[k], edges[k + 2]
print(f"F2COUNT the copy's upper row x {x0}-{x1} of the crop ({len(prof)} px wide, median height {np.median(ht):.0f}); lines between teeth at x {[int(x0 + d) for d in md]}; teeth's widths {[int(v) for v in w]}")
print(f"  the front pair x {x0 + fp0}-{x0 + fp1} ({fp1 - fp0} px), its middle at {((fp0 + fp1) / 2) / len(prof):.2f} of the row; the row is {len(prof) / (fp1 - fp0):.2f} front pairs wide; teeth left of it {k}, right of it {len(w) - k - 2}; widths over a front tooth: left {[round(float(v) / ((fp1 - fp0) / 2), 2) for v in w[:k]]}, right {[round(float(v) / ((fp1 - fp0) / 2), 2) for v in w[k + 2:]]}")
