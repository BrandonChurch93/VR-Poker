#!/usr/bin/env python3
"""probelum.py <part mask still> <still> [<still> ...]: the lum the stills show on the tongue's px (the mask's tongue colour, the same view and face), whole
and by depth under the tongue's top edge, column by column. For the probes of zeropart.py: how much light the game lays on the tongue with no colour under it."""
import sys, numpy as np
from PIL import Image
m = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(int); t = np.abs(m - np.array([242, 218, 102])).sum(2) < 60; ys, xs = np.where(t)
for p in sys.argv[2:]:
    a = np.array(Image.open(p).convert('RGB')).astype(float); lum = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
    prof = []
    for dy in (0, 2, 4, 8, 12, 20):
        v = [lum[ys[xs == x].min() + dy, x] for x in np.unique(xs) if ys[xs == x].max() - ys[xs == x].min() > dy]; prof.append(f"{dy} px {np.median(v):.1f}")
    print(f"PROBELUM {p}: tongue {int(t.sum())} px, lum mean {lum[t].mean():.1f}, rgb {a[t].mean(0).round(1).tolist()}; lum under the top edge (median over the columns): " + ', '.join(prof))
