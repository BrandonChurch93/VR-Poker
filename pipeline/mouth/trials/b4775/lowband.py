#!/usr/bin/env python3
"""lowband.py <label=dir of a film draw at 13.3 (vince_film_seat6_laugh.png and .parts.png)> ...: a print for the readers' find "lower teeth four
separate blocks, higher and narrower than the copy's band, darker than the upper" (m370/m375 on VT78). Reads the two rows in the draw from the
parts picture (upper 255,15,19; lower 156,221,86) and in the copy of F2's laughing mouth by colour (f2rows.py's reading: /tmp/apcopy/F2.png, a copy
of the approved sheet, crop x 1650..1940, y 480..647; lum over 95, saturation under 0.35; the toothpick's columns from x 195 on left out of the
lower row). For each: the lower row's width over the upper row's, its strip's height over the upper strip's (medians over the columns that hold
it), the dark between the rows over the upper strip (columns where both show), the columns inside its span that hold none of it, its lum over the
upper row's, and its column heights along the row. The copy's mouth is seen turned and the draw's from the front: widths are given over the upper
row's own width for that reason, and no number here is a bar."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
L = np.array([.299, .587, .114])
def say(name, up, lo, pic):
    lum = pic @ L; cu, cl = up.sum(axis=0), lo.sum(axis=0); xu, xl = np.nonzero(cu)[0], np.nonzero(cl)[0]
    both = (cu > 0) & (cl > 0); hu, hl = np.median(cu[cu > 0]), np.median(cl[cl > 0])
    gap = [np.nonzero(lo[:, x])[0].min() - np.nonzero(up[:, x])[0].max() - 1 for x in np.nonzero(both)[0]]
    span = cl[xl.min():xl.max() + 1]; ll, k = ndimage.label(lo); pcs = sorted(int((ll == i).sum()) for i in range(1, k + 1)); pcs = [p for p in pcs if p >= 20]
    print(f"{name}: upper row x {xu.min()}..{xu.max()} ({len(range(xu.min(), xu.max() + 1))} px), strip {hu:.0f} px; lower row x {xl.min()}..{xl.max()} "
          f"({xl.max() - xl.min() + 1} px), strip {hl:.0f} px")
    print(f"   lower width over upper width {(xl.max() - xl.min() + 1) / (xu.max() - xu.min() + 1):.2f}; lower strip over upper strip {hl / hu:.2f}; "
          f"dark between the rows over the upper strip {np.median(gap) / hu:.2f} (median {np.median(gap):.0f} px, {min(gap)} to {max(gap)}, {len(gap)} columns)")
    print(f"   columns inside the lower row's span that hold none of it {int((span == 0).sum())} of {len(span)}; pieces of 20 px or more {len(pcs)} {pcs}; "
          f"lum lower {np.median(lum[lo]):.0f} over upper {np.median(lum[up]):.0f} = {np.median(lum[lo]) / np.median(lum[up]):.2f}")
    n = max(1, len(span) // 30); print("   lower row's column heights along the row, left to right: " + ' '.join(str(int(v)) for v in span[::n]))
c = np.array(Image.open('/tmp/apcopy/F2.png').convert('RGB').crop((1650, 480, 1940, 647))).astype(float)
lum = c @ L; sat = (c.max(axis=2) - c.min(axis=2)) / np.maximum(c.max(axis=2), 1)
t = (lum > 95) & (sat < 0.35); box = np.zeros_like(t); box[50:125, 60:235] = True; t &= box
lab, n = ndimage.label(t); keep = np.zeros_like(t)
for i in range(1, n + 1):
    if (lab == i).sum() >= 40: keep |= lab == i
ys = np.nonzero(keep)[0]; rs = keep.sum(axis=1); mid = [y for y in range(ys.min(), ys.max()) if rs[y] == 0]; cut = mid[len(mid) // 2]
up, lo = keep.copy(), keep.copy(); up[cut:] = False; lo[:cut] = False; lo[:, 195:] = False
def biggest(a):
    l, k = ndimage.label(a); return l == 1 + int(np.argmax(ndimage.sum(a, l, range(1, k + 1))))
say("the copy of F2, every pale piece under the cut (toothpick's columns out): a first reading, WRONG as the lower teeth, kept to show the slip", up, lo, c)
say("the copy of F2, each row's biggest joined piece (vlow.py's reading)", biggest(up), biggest(lo), c)
l2, k2 = ndimage.label(lo)
for i in range(1, k2 + 1):
    q = l2 == i; ys2, xs2 = np.nonzero(q); print(f"   copy, a pale piece under the cut: {int(q.sum())} px, x {xs2.min()}..{xs2.max()}, y {ys2.min()}..{ys2.max()}, rgb median {np.median(c[q], axis=0).astype(int).tolist()}")
for a in sys.argv[1:]:
    l, d = a.split('=')
    m = np.array(Image.open(f'{d}/vince_film_seat6_laugh.parts.png').convert('RGB')).astype(float); p = np.array(Image.open(f'{d}/vince_film_seat6_laugh.png').convert('RGB')).astype(float)
    up = np.linalg.norm(m - np.array([255., 15., 19.]), axis=2) < 14; lo = np.linalg.norm(m - np.array([156., 221., 86.]), axis=2) < 14
    if not lo.any(): print(f"{l}: no lower row px in the parts picture"); continue
    say(l, up, lo, p)
