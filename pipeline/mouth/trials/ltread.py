#!/usr/bin/env python3
"""ltread.py <name> ...: the lower row's px seen in the part mask at D2.10 frame 9 (close 13.3 and seat 26.3 degrees upright): px, box, the tallest and the median
column, the columns wide, and lower px over upper px."""
import sys, numpy as np
from PIL import Image
O = '/tmp/mouth-proof/b2952/'
def near(M, c): return np.linalg.norm(M - np.array(c, float), axis=2) < 14
for n in sys.argv[1:]:
    for v in ('front13.3', 'seat26.3'):
        M = np.array(Image.open(O + f'{n}mask/sal_rough_{v}_D2.10_f9.png').convert('RGB')).astype(float); lo = near(M, [156, 221, 86]); up = near(M, [255, 15, 19]); s = ''
        if lo.any():
            ys, xs = np.nonzero(lo); hs = lo.sum(0); hs = hs[hs > 0]; s = f", x {xs.min()} to {xs.max()}, y {ys.min()} to {ys.max()}, {len(hs)} columns, tallest {int(hs.max())} px, median {int(np.median(hs))} px"
        ys, xs = np.nonzero(up); print(f"LTREAD {n} {v}: lower row seen {int(lo.sum())} px{s} | upper row {int(up.sum())} px, {xs.max() - xs.min() + 1} wide | lower over upper {lo.sum() / up.sum():.2f}")
