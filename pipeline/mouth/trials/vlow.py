#!/usr/bin/env python3
"""vlow.py copy | <plain still> <mask still> [name]: B2566 (4), Vince's lower teeth at the laugh's peak, two rows read from the part mask's still (upper row
drawn 255, 15, 19; lower row 156, 221, 86) or, for `copy`, from the copy of F2's laughing mouth by colour (f2rows.py's reading, toothpick's columns left out):
  LOWER OVER UPPER  over the columns where both rows show, the px of each row in the column; each strip's height is the median over those columns
                    (lowrow.py's reading; the copy of F2 0.50);
  STACK             "a stack of back teeth at the right end of the lower row": the lower row's tallest column (the 98th centile of its columns' px, columns
                    of 1 px left out) over its median column, and how many columns stand over 1.5 times the median and where in the row they lie
                    (0 the row's left end, 1 its right end in the picture)."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
if sys.argv[1] == 'copy':
    c = np.array(Image.open('/tmp/apcopy/F2.png').convert('RGB').crop((1650, 480, 1940, 647))).astype(float); name = 'the copy of F2'
    lum = c @ np.array([.299, .587, .114]); sat = (c.max(axis=2) - c.min(axis=2)) / np.maximum(c.max(axis=2), 1)
    t = (lum > 95) & (sat < 0.35); box = np.zeros_like(t); box[50:125, 60:235] = True; t &= box
    lab, n = ndimage.label(t); keep = np.zeros_like(t)
    for i in range(1, n + 1):
        if (lab == i).sum() >= 40: keep |= lab == i
    ys = np.nonzero(keep)[0]; rowsum = keep.sum(axis=1); mid = [y for y in range(ys.min(), ys.max()) if rowsum[y] == 0]; cut = mid[len(mid) // 2]
    up, lo = keep.copy(), keep.copy(); up[cut:] = False; lo[:cut] = False; lo[:, 195:] = False
    def biggest(a):
        l, k = ndimage.label(a); return l == 1 + int(np.argmax(ndimage.sum(a, l, range(1, k + 1))))
    up, lo = biggest(up), biggest(lo)
else:
    m = np.array(Image.open(sys.argv[2]).convert('RGB')).astype(float); name = sys.argv[3] if len(sys.argv) > 3 else sys.argv[1]
    r1 = np.linalg.norm(m - np.array([255., 15., 19.]), axis=2) < 14; r2 = np.linalg.norm(m - np.array([156., 221., 86.]), axis=2) < 14
    up, lo = sorted([r1, r2], key=lambda r: np.nonzero(r)[0].mean())
cu, cl = up.sum(axis=0), lo.sum(axis=0); both = (cu > 0) & (cl > 0)
hu, hl = float(np.median(cu[both])), float(np.median(cl[both]))
xs = np.nonzero(cl > 1)[0]; h = cl[xs].astype(float); med = float(np.median(h)); top = float(np.percentile(h, 98)); tall = xs[h > 1.5 * med]
where = f"{(tall.min() - xs.min()) / max(xs.max() - xs.min(), 1):.2f} to {(tall.max() - xs.min()) / max(xs.max() - xs.min(), 1):.2f} of the row" if len(tall) else 'none'
print(f"VLOW {name}: upper strip {hu:.0f} px, lower strip {hl:.0f} px over {int(both.sum())} columns: LOWER OVER UPPER {hl / hu:.2f}; STACK tallest column {top:.0f} px over the median {med:.0f} px = {top / med:.2f}, columns over 1.5 times the median {len(tall)} of {len(xs)} ({where})")
