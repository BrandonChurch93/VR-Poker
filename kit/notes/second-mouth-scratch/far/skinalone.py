#!/usr/bin/env python3
"""skinalone.py <dir of skinalone.mjs> [x,y ...]: B3880 (5). For each tick: the px where the magenta and the green stills differ by more than 8 in a channel (the clear
shows there, wholly or by a sample), in 4-joined pieces. The piece that reaches the picture's edge is the outside of the head's outline; every other piece is inside
it. Printed: the count inside, each piece's px count and box (the largest first), and for each named px (a dot of the row) whether the clear shows there."""
import sys, json, numpy as np
from PIL import Image
from scipy import ndimage
d = sys.argv[1]; named = [tuple(int(v) for v in a.split(',')) for a in sys.argv[2:]]; J = json.load(open(f'{d}/skinalone.json'))
for t in J['ticks']:
    A = np.asarray(Image.open(f"{d}/t{t['tick']}.magenta.png").convert('RGB')).astype(int); B = np.asarray(Image.open(f"{d}/t{t['tick']}.green.png").convert('RGB')).astype(int)
    diff = np.abs(A - B).max(2) > 8; lab, n = ndimage.label(diff); edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    rows = []
    for k in range(1, n + 1):
        if k in edge: continue
        ys, xs = np.nonzero(lab == k); rows.append((len(xs), xs.min(), xs.max(), ys.min(), ys.max()))
    rows.sort(reverse=True); inside = sum(r[0] for r in rows)
    print(f"tick {t['tick']}: the clear shows at {int(diff.sum())} px; outside the outline {int(diff.sum()) - inside}; inside the outline {inside} px in {len(rows)} pieces: " + "; ".join(f"{r[0]} px at x {r[1]} to {r[2]}, y {r[3]} to {r[4]}" for r in rows[:14]) + (f"; and {len(rows) - 14} more" if len(rows) > 14 else ""))
    for x, y in named: print(f"   px {x},{y}: the clear {'shows' if diff[y, x] else 'does not show'} (magenta still {A[y, x].tolist()}, green still {B[y, x].tolist()})")
