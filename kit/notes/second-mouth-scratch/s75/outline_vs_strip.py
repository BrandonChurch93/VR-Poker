#!/usr/bin/env python3
"""outline_vs_strip.py <base still> <same still of a head whose upper teeth alone are lit otherwise> x0,y0,x1,y1
Which px the teeth_upper node's outline holds beyond teethlip.py's colour strip (B3399: find which px differ before a count is used).
The outline is stood in for by the px that differ by more than 8 in a channel between the two stills (the page's own outline rule is
"each channel within 8 between the outline picture and the same picture with his upper teeth black"); it prints both sets, the px in one and
not the other by Lum (0.299, 0.587, 0.114), sat and place in the column, and the ratio over a lip Lum given as a 4th argument. Judges nothing."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
box = tuple(int(v) for v in sys.argv[3].split(",")); lip = float(sys.argv[4]) if len(sys.argv) > 4 else None
a = np.asarray(Image.open(sys.argv[1]).convert("RGB").crop(box)).astype(float); b = np.asarray(Image.open(sys.argv[2]).convert("RGB").crop(box)).astype(float)
d = np.abs(a - b).max(2); lab, n = ndi.label(d > 8); sizes = ndi.sum(d > 8, lab, range(1, n + 1)); up = lab == int(np.argmax(sizes)) + 1
R, G, B = a[..., 0], a[..., 1], a[..., 2]; lum = 0.299 * R + 0.587 * G + 0.114 * B; mx = a.max(2); mn = a.min(2); sat = (mx - mn) / np.maximum(mx, 1)
dd = np.maximum(mx - mn, 1e-9); hue = np.where(mx == R, ((G - B) / dd) % 6, np.where(mx == G, (B - R) / dd + 2, (R - G) / dd + 4)) * 60
teeth = (hue >= 17) & (hue <= 45) & (sat < 0.47) & (lum >= 90); tl, tn = ndi.label(teeth); best = None
for i in range(1, tn + 1):
    ys, xs = np.nonzero(tl == i)
    if ys.min() == 0 or xs.min() == 0 or ys.max() == a.shape[0] - 1 or xs.max() == a.shape[1] - 1 or ys.max() - ys.min() + 1 > 0.3 * a.shape[0]: continue
    if best is None or len(ys) > best[0]: best = (len(ys), i)
U = tl == best[1]; ys, xs = np.nonzero(up)
print(f"px differing by more than 8: {int((d > 8).sum())} in {n} pieces; the largest {int(up.sum())} px on x {xs.min()}-{xs.max()}, y {ys.min()}-{ys.max()}, mean Lum {lum[up].mean():.1f}" + (f", over the lip's {lip}: {lum[up].mean() / lip:.3f}" if lip else ""))
print(f"colour strip: {int(U.sum())} px, mean Lum {lum[U].mean():.1f}" + (f", over the lip's {lip}: {lum[U].mean() / lip:.3f}" if lip else ""))
o = up & ~U; oy, ox = np.nonzero(o); top = np.full(up.shape[1], -1); bot = np.full(up.shape[1], -1)
for x in np.unique(xs): c = np.nonzero(up[:, x])[0]; top[x] = c.min(); bot[x] = c.max()
rel = (oy - top[ox]) / np.maximum(1, bot[ox] - top[ox])
print(f"in the difference piece and not in the strip: {int(o.sum())} px, mean Lum {lum[o].mean():.1f}: Lum under 70: {int((o & (lum < 70)).sum())}; 70 to 90: {int((o & (lum >= 70) & (lum < 90)).sum())}; 90 or over with sat 0.47 or over: {int((o & (lum >= 90) & (sat >= 0.47)).sum())}; 90 or over with the hue outside 17 to 45: {int((o & (lum >= 90) & (sat < 0.47) & ((hue < 17) | (hue > 45))).sum())}; teeth-coloured in another piece: {int((o & teeth).sum())}")
print(f"  their place in the piece's column: the top fifth {int((rel < 0.2).sum())}, the middle {int(((rel >= 0.2) & (rel <= 0.8)).sum())}, the bottom fifth {int((rel > 0.8).sum())}; in the outermost 11 columns of each end {int(((ox < xs.min() + 11) | (ox > xs.max() - 11)).sum())}")
print(f"in the strip and not in the difference piece: {int((U & ~up).sum())} px")
