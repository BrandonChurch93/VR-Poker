#!/usr/bin/env python3
"""SCRATCH gaps_rd.py <still.png> x0 x1 y0 y1 [dark=130 light=150]: per row of the box, the runs of px darker than <dark> (mean of R, G, B) that have px of <light> or more on both sides in the box
(a dark gap between tooth-light px), their count and breadths. A print, no bar, judges no look."""
import sys, numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int).sum(2) / 3; x0, x1, y0, y1 = [int(v) for v in sys.argv[2:6]]
dk = float(sys.argv[6]) if len(sys.argv) > 6 else 130; lt = float(sys.argv[7]) if len(sys.argv) > 7 else 150
tot = 0; cols = set(); most = 0
for y in range(y0, y1 + 1):
    r = a[y, x0:x1 + 1]; L = np.nonzero(r >= lt)[0]; runs = []
    if len(L) > 1:
        x = L[0]
        while x <= L[-1]:
            if r[x] < dk:
                s = x
                while x <= L[-1] and r[x] < lt: x += 1
                n = int((r[s:x] < dk).sum()); runs.append((x0 + s, n)); tot += n; cols.update(range(x0 + s, x0 + x))
            else: x += 1
    most = max(most, len(runs)); print(f"  y {y}: {len(runs)} gaps " + " ".join(f"x{s}:{n}" for s, n in runs))
print(f"{sys.argv[1].split('/')[-1]} box x {x0}-{x1} y {y0}-{y1}: dark px in gaps {tot}; most gaps in one row {most}; columns touched {len(cols)}")
