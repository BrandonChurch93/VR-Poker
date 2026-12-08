#!/usr/bin/env python3
"""dotsat.py <mask.png> <nomask.png> x,y [x,y ...]: at each px named, the two stills' colours and the greatest difference in its 3 by 3 (for a pair drawn
at another tier, read at the dots the rough pair found); then, over the whole pair, the joined pieces where the two differ by more than 8 with their
size and box."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int); b = np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(int); d = np.abs(a - b).max(2)
for s in sys.argv[3:]:
    x, y = [int(v) for v in s.split(',')]; print(f"{x},{y}: mask {a[y, x].tolist()} nomask {b[y, x].tolist()}; greatest difference in its 3 by 3: {int(d[y - 1:y + 2, x - 1:x + 2].max())}")
lab, n = nd.label(d > 8, structure=np.ones((3, 3)))
for i in range(1, n + 1): ys, xs = np.nonzero(lab == i); print(f"joined piece {i}: {len(xs)} px, box x {xs.min()}-{xs.max()} y {ys.min()}-{ys.max()}, mask's colour at its first px {a[ys[0], xs[0]].tolist()}")
