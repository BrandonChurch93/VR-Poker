#!/usr/bin/env python3
"""lowline.py <name> <part mask's still> [...]: Vince's lower row in the mask's still (156, 221, 86), by column: the row's span in x, and at 9 places along it the
top line's y, the bottom's y and the px tall; then the top line's bow (the middle's y less the mean of the two ends' y: over 0 = bows down with the lip), the
greatest step between neighbouring columns of the top line, and the strip's height's least, median and greatest. The copy F2 (crop px): row 4 to 7 px tall over
56 % of the opening's width, its top line 105 -> 111 -> 108 (a bow of 4.5 px on an opening 170 wide: 7.7 px on ours of 289)."""
import sys, numpy as np
from PIL import Image
for name, f in zip(sys.argv[1::2], sys.argv[2::2]):
    M = np.array(Image.open(f).convert('RGB')).astype(float); a = np.linalg.norm(M - np.array([156, 221, 86.]), axis=2) < 14; a[:400] = False; a[620:] = False; a[:, :420] = False; a[:, 800:] = False
    cols = np.where(a.sum(0) >= 2)[0]; x0, x1 = cols.min(), cols.max(); top = np.array([np.where(a[:, x])[0].min() for x in cols]); bot = np.array([np.where(a[:, x])[0].max() for x in cols]); h = a.sum(0)[cols]
    k = np.linspace(0, len(cols) - 1, 9).astype(int); e = max(len(cols) // 10, 1)
    bow = np.median(top[len(cols) // 2 - e:len(cols) // 2 + e]) - (np.median(top[:e]) + np.median(top[-e:])) / 2
    print(f"LOWLINE {name}: x {x0} to {x1} ({len(cols)} columns); top y {' '.join(str(int(top[i])) for i in k)}; bottom y {' '.join(str(int(bot[i])) for i in k)}; tall {' '.join(str(int(h[i])) for i in k)}; bow {bow:+.1f} px; greatest step of the top line {int(np.abs(np.diff(top)).max())} px; tall least {int(h.min())}, median {int(np.median(h))}, greatest {int(h.max())}")
