#!/usr/bin/env python3
"""hbars.py <label> <lit still> <parts still> [<base's lit still> <base's parts still>] [--boxes]: the bars (h3) to (h7) of VT80 (Report 204, B4787 (2)), on one view.
The hollow's px: the parts still's white (every channel within 14 of 239, 219, 219) inside the box of the upper row's px (within 14 of 255, 15, 19) widened by half its
width to each side, by its height up and three times its height down, as cornernow.vt78.txt counts them. Printed: the hollow's px, their median colour in
the lit still, red over 70, over 50, red 85 to 95; with --boxes the two corner boxes of the laugh at 13.3 degrees (still x 235..270, y 545..580 and x
660..700, y 545..585, the last column and line left out, as the print of VT78 counted): hollow px, median red, red over 70, and the neighbour steps (pairs of px side by side or one above the other, both the hollow's, both
in the box, whose red differs by over 20); the gums' px (the parts still's 255, 39, 221) and those of them below the upper row's lower edge; with a base: the px outside the base's and the trial's hollow px widened by 1 px that differ
by over 8 in any channel, and where."""
import sys, numpy as np
from PIL import Image
args = [a for a in sys.argv[1:] if a != '--boxes']; boxes = '--boxes' in sys.argv
def rd(p): return np.array(Image.open(p).convert('RGB')).astype(int)
def near(m, c): return np.abs(m - np.array(c)).max(axis=2) < 14
def hollow(m):
    up = near(m, (255, 15, 19)); ys, xs = np.nonzero(up); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max(); w, h = x1 - x0, y1 - y0
    box = np.zeros(m.shape[:2], bool); box[max(0, y0 - h):y1 + 3 * h, max(0, x0 - w // 2):x1 + w // 2] = True
    return near(m, (239, 219, 219)) & box, (x0, x1, y0, y1)
def grow(a):
    q = a.copy(); q[1:] |= a[:-1]; q[:-1] |= a[1:]; q[:, 1:] |= a[:, :-1]; q[:, :-1] |= a[:, 1:]; q[1:, 1:] |= a[:-1, :-1]; q[:-1, :-1] |= a[1:, 1:]; q[1:, :-1] |= a[:-1, 1:]; q[:-1, 1:] |= a[1:, :-1]; return q
label, lit, parts = args[:3]; p = rd(lit); m = rd(parts); ho, (x0, x1, y0, y1) = hollow(m); r = p[..., 0]
ys, xs = np.nonzero(ho)
print(f"{label}: upper row x {x0}..{x1}, y {y0}..{y1}; hollow px {int(ho.sum())} (x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}), median {[int(v) for v in np.median(p[ho], 0)]}, red over 70: {int((ho & (r > 70)).sum())}, over 50: {int((ho & (r > 50)).sum())}, red 85 to 95: {int((ho & (r >= 85) & (r <= 95)).sum())}")
gum = near(m, (255, 39, 221))
print(f"   gums' px in the parts still: {int(gum.sum())}, of them below the upper row's lower edge (y over {y1}): {int(gum[y1 + 1:].sum())}")
if boxes:
    tot = 0
    for nm, (bx0, bx1, by0, by1) in (('left corner', (235, 270, 545, 580)), ('right corner', (660, 700, 545, 585))):
        h = ho[by0:by1, bx0:bx1]; rr = r[by0:by1, bx0:bx1]
        st = int((h[:, 1:] & h[:, :-1] & (np.abs(rr[:, 1:] - rr[:, :-1]) > 20)).sum() + (h[1:] & h[:-1] & (np.abs(rr[1:] - rr[:-1]) > 20)).sum())
        tot += int((h & (rr > 70)).sum())
        print(f"   {nm} (x {bx0}..{bx1}, y {by0}..{by1}): hollow px {int(h.sum())}, median red {int(np.median(rr[h])) if h.any() else 0} (5th centile {int(np.percentile(rr[h], 5)) if h.any() else 0}, 95th {int(np.percentile(rr[h], 95)) if h.any() else 0}), median colour {[int(v) for v in np.median(p[by0:by1, bx0:bx1][h], 0)] if h.any() else []}, red over 70: {int((h & (rr > 70)).sum())}, neighbour steps over 20: {st}")
    print(f"   red over 70 in the two boxes: {tot}")
if len(args) >= 5:
    bp, bm = rd(args[3]), rd(args[4]); bho, _ = hollow(bm); out = ~(grow(ho) | grow(bho)); d = np.abs(p - bp).max(axis=2)
    bad = out & (d > 8); ys, xs = np.nonzero(bad)
    print(f"   against the base's still: px differing at all {int((d > 0).sum())}, by over 8: {int((d > 8).sum())}; outside the hollow's px and 1 px of rim: differing at all {int((out & (d > 0)).sum())}, by over 8: {int(bad.sum())}" + (f" (x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}, greatest {int(d[bad].max())})" if bad.any() else '') + f"; the parts stills: px differing {int((np.abs(m - bm).max(axis=2) > 0).sum())}")
