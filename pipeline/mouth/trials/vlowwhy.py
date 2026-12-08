#!/usr/bin/env python3
"""vlowwhy.py <dir of vrow.sh's stills> <tier> <view> [...views]: B3645 (2), why the lower row's width by colour falls short of its width by part: on
the part mask's still the lower row's px (green 156,221,86 within 40); on the lit still at those px the copy's rule (saturation under 0.30 and Lum over
110). Printed for each view: the row's px and columns by part; the px that pass both, saturation only, Lum only, neither; then along the row's columns
in 8 equal runs, left to right: px, the share that passes, the median saturation and Lum. Saturation = (max - min) / max; Lum = 0.299 R + 0.587 G +
0.114 B (vwidth.py's)."""
import sys, numpy as np
from PIL import Image
d, tier = sys.argv[1], sys.argv[2]
for v in sys.argv[3:]:
    m = np.asarray(Image.open(f'{d}/vince_{tier}_{v}_mask.png').convert('RGB')).astype(int); a = np.asarray(Image.open(f'{d}/vince_{tier}_{v}_plain.png').convert('RGB')).astype(float)
    lo = (np.abs(m - np.array([156, 221, 86])).max(2) <= 40); mx = a.max(2); sat = (mx - a.min(2)) / np.maximum(mx, 1); lum = 0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]
    s = sat < 0.30; l = lum > 110; xs = np.nonzero(lo.any(0))[0]
    if not len(xs): print(f"{tier} {v}: no px of the lower row"); continue
    print(f"{tier} {v}: lower row by part {int(lo.sum())} px in {len(xs)} columns (x {xs[0]} to {xs[-1]}); pass both {int((lo & s & l).sum())}, saturation only {int((lo & s & ~l).sum())}, Lum only {int((lo & ~s & l).sum())}, neither {int((lo & ~s & ~l).sum())}")
    for i, run in enumerate(np.array_split(xs, 8)):
        c = np.zeros(lo.shape, bool); c[:, run] = True; k = lo & c; n = int(k.sum())
        if n: print(f"   run {i + 1} (x {run[0]}-{run[-1]}): {n} px, pass {(k & s & l).sum() / n:.2f}, median saturation {np.median(sat[k]):.2f}, median Lum {np.median(lum[k]):.0f}")
