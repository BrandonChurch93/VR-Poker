#!/usr/bin/env python3
"""uprow1.py <plain part mask> <mm per px> [x0,x1] [name]: B2715, how much of Sal's upper row is seen in one still of the game's page (maskhead.py's colours:
the upper row red). A column at a time where the mask shows the row: SEEN = its lowest seen px less its topmost seen px, plus one, in px and mm (the row from
the lip's edge down to its tips, where no other thing stands before it). The row's px, the columns, the median over the whole row and over its middle six tenths, and the lowest tenth."""
import sys, numpy as np
from PIL import Image
A = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(float); mm = float(sys.argv[2])
x0, x1 = [int(v) for v in sys.argv[3].split(',')] if len(sys.argv) > 3 else (0, A.shape[1]); name = sys.argv[4] if len(sys.argv) > 4 else sys.argv[1]
r = (A[..., 0] > 215) & (A[..., 1] < 120) & (A[..., 2] < 100); r[:, :x0] = False; r[:, x1:] = False
cols = np.nonzero(r.sum(0) >= 1)[0]
if len(cols) == 0: print(f"UPROW1 {name}: the upper row is seen in 0 px"); sys.exit(0)
h = np.array([np.nonzero(r[:, x])[0].max() - np.nonzero(r[:, x])[0].min() + 1 for x in cols], float)
mid = h[np.abs(cols - cols.mean()) < 0.3 * (cols.max() - cols.min())]
print(f"UPROW1 {name}: the upper row seen {int(r.sum())} px over {len(cols)} columns x {cols.min()}-{cols.max()}, {mm:.3f} mm a px; SEEN by column, whole row {np.median(h) * mm:.1f} mm ({np.percentile(h, 10) * mm:.1f} to {np.percentile(h, 90) * mm:.1f}; {np.median(h):.0f} px); the middle six tenths {np.median(mid) * mm:.1f} mm ({np.median(mid):.0f} px)")
