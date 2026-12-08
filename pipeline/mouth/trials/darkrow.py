#!/usr/bin/env python3
"""darkrow.py <name and tier> <tree and light> <plain still> <part mask's still>: B3205 (4) / B3253 (3)'s row, red first: "the inside is a pure red, not the copy's
brown-black (dark part (52,8,5) / (48,7,4) in rows 1 and 2, (69,14,9) / (55,9,6) in rows 3 and 4; the copy (38,14,12))". The dark part: the hollow's own px (the
mask's part 5, one px in from its edge; box x 420-800, y 400-620 at 13.3 degrees) under Lum 40; its median colour; green over red and blue over red. The copy F2 by
this builder's reading (f2open.py): 38, 13, 12, so 0.34 and 0.32 (the readers': 38, 14, 12 and 46, 18, 16: 0.37 to 0.39, 0.32 to 0.35). GREEN when both shares
stand within 0.10 of 0.34 and 0.32 AND the dark part's red is within 15 of 38; RED otherwise (the widths are this builder's own, STATED)."""
import sys, numpy as np
from PIL import Image
name, tree = sys.argv[1:3]; A, M = [np.array(Image.open(f).convert('RGB')).astype(float) for f in sys.argv[3:5]]; L = A @ np.array([.299, .587, .114])
h = np.linalg.norm(M - np.array([239, 219, 219.]), axis=2) < 14; q = h.copy(); q[1:] &= h[:-1]; q[:-1] &= h[1:]; q[:, 1:] &= h[:, :-1]; q[:, :-1] &= h[:, 1:]
B = np.zeros(L.shape, bool); B[400:620, 420:800] = True; q &= B; d = q & (L < 40)
if d.sum() < 50: print(f"DARKROW {name}: dark px {int(d.sum())}: too few to read"); sys.exit(0)
c = np.median(A[d], 0); g, b = c[1] / c[0], c[2] / c[0]; ok = abs(g - 0.34) <= 0.10 and abs(b - 0.32) <= 0.10 and abs(c[0] - 38) <= 15
print(f"DARKROW {name}, read under {tree}: hollow {int(q.sum())} px, its dark part (under Lum 40) {int(d.sum())} px = {100 * d.sum() / q.sum():.0f} %, median colour {c[0]:.0f}, {c[1]:.0f}, {c[2]:.0f}: "
      f"green over red {g:.2f} (copy 0.34), blue over red {b:.2f} (copy 0.32), red {c[0]:.0f} (copy 38, within 15): {'GREEN' if ok else 'RED'}")
