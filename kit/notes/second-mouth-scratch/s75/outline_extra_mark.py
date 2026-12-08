#!/usr/bin/env python3
"""outline_extra_mark.py <base still> <still with the upper teeth alone lit otherwise> x0,y0,x1,y1 <copy .png> cx0,cy0,cx1,cy1 <out.png>
By the lead's B3809 (2): the px the outline (stood in for by the px differing by more than 8 between the two stills, as outline_vs_strip.py) holds beyond
teethlip.py's colour strip, marked on the base's still at full size (left as drawn, right with those px in magenta), and named: how many lie in the strip's
1 px ring (8-joined), their Lum (0.299, 0.587, 0.114), and for the copy the same ring of its own strip with its Lum, so the two sides can be set side by side.
The copy's cut is read only and is not written to the picture. Judges nothing."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
box = tuple(int(v) for v in sys.argv[3].split(","))
def strip(a):
    R, G, B = a[..., 0], a[..., 1], a[..., 2]; lum = 0.299 * R + 0.587 * G + 0.114 * B; mx = a.max(2); mn = a.min(2); sat = (mx - mn) / np.maximum(mx, 1)
    dd = np.maximum(mx - mn, 1e-9); hue = np.where(mx == R, ((G - B) / dd) % 6, np.where(mx == G, (B - R) / dd + 2, (R - G) / dd + 4)) * 60
    teeth = (hue >= 17) & (hue <= 45) & (sat < 0.47) & (lum >= 90); tl, tn = ndi.label(teeth); best = None
    for i in range(1, tn + 1):
        ys, xs = np.nonzero(tl == i)
        if ys.min() == 0 or xs.min() == 0 or ys.max() == a.shape[0] - 1 or xs.max() == a.shape[1] - 1 or ys.max() - ys.min() + 1 > 0.3 * a.shape[0]: continue
        if best is None or len(ys) > best[0]: best = (len(ys), i)
    return tl == best[1], lum, sat, hue
A = Image.open(sys.argv[1]).convert("RGB").crop(box); a = np.asarray(A).astype(float); b = np.asarray(Image.open(sys.argv[2]).convert("RGB").crop(box)).astype(float)
d = np.abs(a - b).max(2); lab, n = ndi.label(d > 8); sizes = ndi.sum(d > 8, lab, range(1, n + 1)); up = lab == int(np.argmax(sizes)) + 1
U, lum, sat, hue = strip(a); o = up & ~U; s8 = np.ones((3, 3), bool); ring = ndi.binary_dilation(U, structure=s8) & ~U; ring2 = ndi.binary_dilation(U, structure=s8, iterations=2) & ~U
print(f"base: outline's stand-in {int(up.sum())} px, colour strip {int(U.sum())} px; in the first and not the second {int(o.sum())} px, mean Lum {lum[o].mean():.1f}")
print(f"  of them in the strip's 1 px ring {int((o & ring).sum())}, in its 2 px ring {int((o & ring2).sum())}, farther {int((o & ~ring2).sum())}; the strip's 1 px ring is {int(ring.sum())} px, mean Lum {lum[ring].mean():.1f}, of which the outline holds {int((ring & up).sum())}")
print(f"  by colour: hue 17 to 45 and sat under 0.47 (a tooth's colour, Lum under 90) {int((o & (hue >= 17) & (hue <= 45) & (sat < 0.47)).sum())}; hue 17 to 45 with sat 0.47 or over {int((o & (hue >= 17) & (hue <= 45) & (sat >= 0.47)).sum())}; hue outside 17 to 45 {int((o & ((hue < 17) | (hue > 45))).sum())}")
cb = tuple(int(v) for v in sys.argv[5].split(",")); c = np.asarray(Image.open(sys.argv[4]).convert("RGB").crop(cb)).astype(float); Uc, lc, sc, hc = strip(c); rc = ndi.binary_dilation(Uc, structure=s8) & ~Uc
tc = rc & (hc >= 17) & (hc <= 45) & (sc < 0.47)
print(f"copy: colour strip {int(Uc.sum())} px, mean Lum {lc[Uc].mean():.1f}; its 1 px ring {int(rc.sum())} px, mean Lum {lc[rc].mean():.1f}; of the ring, a tooth's hue and sat with Lum under 90: {int(tc.sum())} px, mean Lum {lc[tc].mean() if tc.sum() else 0:.1f}")
both = Uc | tc; print(f"  the copy's strip with those ring px added: {int(both.sum())} px, mean Lum {lc[both].mean():.1f} (the strip alone {lc[Uc].mean():.1f})")
tb = ring & (hue >= 17) & (hue <= 45) & (sat < 0.47); bb = U | tb; print(f"  the base's strip with its like ring px added: {int(bb.sum())} px, mean Lum {lum[bb].mean():.1f} (the strip alone {lum[U].mean():.1f}; the outline's stand-in {lum[up].mean():.1f})")
m = np.asarray(A).copy(); m[o] = (255, 0, 255); W, H = A.size; out = Image.new("RGB", (2 * W + 4, H), (0, 0, 0)); out.paste(A, (0, 0)); out.paste(Image.fromarray(m), (W + 4, 0)); out.save(sys.argv[6])
