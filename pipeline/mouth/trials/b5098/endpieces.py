"""B5098: the lower row's end on a still, by the parts' still: the joined pieces (8 neighbours) of the lower row's pure paint (within 6 of (156,221,86) summed
over the three channels, lowertop.py's rule), their px and boxes; the gums' pure paint (255,39,221) in the still, its px and box.
usage: endpieces.py <parts png> [...]"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
for p in sys.argv[1:]:
    P = np.array(Image.open(p).convert('RGB')).astype(int); lo = np.abs(P - np.array((156, 221, 86))).sum(2) <= 6; gm = np.abs(P - np.array((255, 39, 221))).sum(2) <= 6
    lab, n = ndimage.label(lo, np.ones((3, 3), bool)); out = []
    for k in range(1, n + 1):
        ys, xs = np.nonzero(lab == k); out.append((len(ys), int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max())))
    out.sort(reverse=True)
    print(f"{p}: lower row px {int(lo.sum())}; joined pieces {n}: " + "; ".join(f"{a} px x {b}..{c} y {d}..{e}" for a, b, c, d, e in out))
    if gm.any():
        ys, xs = np.nonzero(gm); print(f"   gums px {int(gm.sum())}, x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}; of them under y {out[0][3]} (the lower row's top): {int((ys >= out[0][3]).sum())}")
    else: print("   gums px 0")
