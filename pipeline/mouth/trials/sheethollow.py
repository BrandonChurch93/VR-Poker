#!/usr/bin/env python3
"""sheethollow.py <a COPY of an approved sheet, never the file in references/approved> <x0> <x1> <y0> <y1> [cut 40]: the dark of an open mouth
on the sheet, for the hollow's row: the px of the box under lum `cut` (plum.py's lum, 0.299 r + 0.587 g + 0.114 b), their mean, centiles, spread
(90th less 10th), the medians of their thirds by height and by columns, and of the nine fields."""
import sys, numpy as np
from PIL import Image
p, x0, x1, y0, y1 = sys.argv[1], *map(int, sys.argv[2:6]); cut = float(sys.argv[6]) if len(sys.argv) > 6 else 40.0
assert '/references/approved/' not in p, 'copy the sheet to /tmp first'
A = np.array(Image.open(p).convert('RGB')).astype(float)[y0:y1, x0:x1]; lum = A @ np.array([0.299, 0.587, 0.114]); m = lum < cut
ys, xs = np.nonzero(m); l = lum[m]; h = ys.max() - ys.min() + 1; w = xs.max() - xs.min() + 1; ty = (ys - ys.min()) * 3 // h; tx = (xs - xs.min()) * 3 // w
q = np.percentile(l, [10, 50, 90])
print('SHEETHOLLOW %s box x %d..%d y %d..%d, px under lum %g: %d; mean %.1f, p10 %.1f, p50 %.1f, p90 %.1f, spread %.1f; mean rgb %s' % (p.split('/')[-1], x0, x1 - 1, y0, y1 - 1, cut, int(m.sum()), l.mean(), *q, q[2] - q[0], np.round(A[m].mean(0)).astype(int).tolist()))
print('  thirds by height (top, middle, bottom) %.1f, %.1f, %.1f; bottom less top %.1f; thirds by columns %.1f, %.1f, %.1f' % (*[np.median(l[ty == i]) for i in range(3)], np.median(l[ty == 2]) - np.median(l[ty == 0]), *[np.median(l[tx == i]) for i in range(3)]))
for i in range(3): print('  ', ['%.1f (%d px)' % (np.median(l[(ty == i) & (tx == j)]), int(((ty == i) & (tx == j)).sum())) if ((ty == i) & (tx == j)).sum() else '-' for j in range(3)])
