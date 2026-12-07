#!/usr/bin/env python3
"""vshare.py <plain still> <part mask's still of the same view and face> [name]: B2413 (1), the tongue's mean lum as a share of the upper teeth row's.
The parts are read from the mask's still (maskhead.py: 1 red, 2 green, 3 the tongue yellow, 5 the hollow white, as the game draws those unlit colours: 255, 15, 19; 156, 221, 86; 242, 219, 102; 239, 219, 219; the upper row is the row of 1 and 2 that
stands higher in the picture), each less its 1 px rim (the game's smoothing mixes a rim px with its neighbour); lum = 0.299 r + 0.587 g + 0.114 b of the
plain still's px. One line: the px and mean lum of the tongue, the upper row, the lower row and the hollow, and SHARE = tongue over upper row."""
import sys, numpy as np
from PIL import Image
p = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(float); m = np.array(Image.open(sys.argv[2]).convert('RGB')).astype(float); name = sys.argv[3] if len(sys.argv) > 3 else sys.argv[1]
assert p.shape == m.shape, (p.shape, m.shape); lum = p @ np.array([.299, .587, .114])
def part(c):
    a = np.linalg.norm(m - np.array(c, float), axis=2) < 14; q = a.copy(); q[1:] &= a[:-1]; q[:-1] &= a[1:]; q[:, 1:] &= a[:, :-1]; q[:, :-1] &= a[:, 1:]; return q
r1, r2, tg, ho = part([255, 15, 19]), part([156, 221, 86]), part([242, 219, 102]), part([239, 219, 219])
rows = sorted([r for r in (r1, r2) if r.any()], key=lambda r: np.nonzero(r)[0].mean())
def say(a): return f"{int(a.sum())} px lum {lum[a].mean():.1f} rgb {', '.join(str(int(round(v))) for v in p[a].mean(0))}" if a.any() else "0 px"
up = rows[0] if rows else np.zeros_like(tg); lo = rows[1] if len(rows) > 1 else np.zeros_like(tg)
sh = lum[tg].mean() / lum[up].mean() if tg.any() and up.any() else float('nan')
print(f"TONGUESHARE {name}: tongue {say(tg)}; upper row {say(up)}; lower row {say(lo)}; hollow {say(ho)}; SHARE tongue over upper row {sh:.2f}")
