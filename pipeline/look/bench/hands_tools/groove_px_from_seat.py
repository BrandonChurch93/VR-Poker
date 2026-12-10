# px that differ from the seat between the standing still and the build's still (frame 833, film): where they lie
import sys, numpy as np
from PIL import Image
from scipy import ndimage
a = np.asarray(Image.open("/tmp/wp/st_833/whole_s1987_f0833_film_2720x1530.png").convert("RGB")).astype(int); b = np.asarray(Image.open(sys.argv[1]).convert("RGB")).astype(int)
d = np.abs(a - b).max(-1); print(f"px that differ at all {int((d > 0).sum())}; by more than 2: {int((d > 2).sum())}; by more than 8: {int((d > 8).sum())}; the largest {int(d.max())}")
m = d > 2; lab, n = ndimage.label(ndimage.binary_dilation(m, iterations=12)); sizes = ndimage.sum(m, lab, range(1, n + 1)); print(f"groups of px over 2 (joined within 24 px): {n}")
for k in np.argsort(-sizes)[:6]:
    g = m & (lab == k + 1); ys, xs = np.nonzero(g)
    if len(xs) < 20: print(f"   a group of {len(xs)} px at x {xs.min()} to {xs.max()}, y {ys.min()} to {ys.max()}, largest {int(d[g].max())}"); continue
    # a curve of the second order through the group, along its long way
    along, across = (xs, ys) if np.ptp(xs) >= np.ptp(ys) else (ys, xs); w = d[g].astype(float); c = np.polyfit(along, across, 2, w=w); off = np.abs(across - np.polyval(c, along)); slope = np.polyval(np.polyder(c), along); dist = off / np.sqrt(1 + slope ** 2)
    big = d[g] > 8
    print(f"   a group of {len(xs)} px over 2 ({int(big.sum())} over 8, largest {int(d[g].max())}) at x {xs.min()} to {xs.max()}, y {ys.min()} to {ys.max()}; from the curve through it: middle {np.median(dist):.1f} px, 99 in 100 within {np.percentile(dist, 99):.1f} px, the farthest {dist.max():.1f} px; of the px over 8 the farthest {dist[big].max() if big.any() else 0:.1f} px")
out = (d > 8) & ~ndimage.binary_dilation(m & np.isin(lab, np.argsort(-sizes)[:2] + 1), iterations=1); print(f"px over 8 outside the two largest groups: {int(out.sum())}")
