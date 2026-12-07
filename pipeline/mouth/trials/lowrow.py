#!/usr/bin/env python3
"""lowrow.py <stills' dir> <tier> <view> <face>: B2434 (4), Sal's lower teeth's row: the height of the lower teeth's strip over the upper teeth's. From the part
mask's still (upper row drawn 255, 15, 19; lower row 156, 221, 86): over the columns where both rows show, the px of each row in the column; the strip's
height is the median over those columns. The readers of t44 read 18 to 19 px against 22 and 31 against 32 on the three kinds; the copy of F1 shows 7 px
against 28 at twice its size: 0.25. Bar: 0.25, within 0.10. Also printed: the lower row's dark gaps on the plain still: the count of runs along the lower
strip's middle line where the lum falls 60 or more under the row's median (the copy shows one unbroken line: 0)."""
import sys, numpy as np
from PIL import Image
d, t, v, f = sys.argv[1:5]
m = np.array(Image.open(f'{d}/sal_{t}_{v}_{f}mask.png').convert('RGB')).astype(float); p = np.array(Image.open(f'{d}/sal_{t}_{v}_{f}plain.png').convert('RGB')).astype(float) @ np.array([.299, .587, .114])
up = np.linalg.norm(m - np.array([255., 15., 19.]), axis=2) < 14; lo = np.linalg.norm(m - np.array([156., 221., 86.]), axis=2) < 14
cu, cl = up.sum(axis=0), lo.sum(axis=0); both = (cu > 0) & (cl > 0); xs = np.nonzero(cl > 0)[0]
hu = float(np.median(cu[both])) if both.any() else 0.0; hl = float(np.median(cl[both])) if both.any() else 0.0; r = hl / hu if hu else float('nan')
gaps = 0; L = []
for x in xs:
    ys = np.nonzero(lo[:, x])[0]; L.append(p[int(np.median(ys)), x])
L = np.array(L); dark = L < np.median(L) - 60 if len(L) else np.zeros(0, bool); gaps = int((dark[1:] & ~dark[:-1]).sum() + (dark[0] if len(dark) else 0))
print(f"LOWROW {d.rstrip('/').split('/')[-1]} {t} {v} {f}: upper strip {hu:.1f} px, lower strip {hl:.1f} px over {int(both.sum())} columns where both show (lower row shows in {len(xs)} columns, {int(lo.sum())} px; upper {int(up.sum())} px); LOWER OVER UPPER {r:.2f} (the copy 0.25; bar 0.15 to 0.35: {'MET' if 0.15 <= r <= 0.35 else 'NOT MET'}); lower row's middle line lum median {np.median(L) if len(L) else 0:.0f}, dark gaps {gaps}")
