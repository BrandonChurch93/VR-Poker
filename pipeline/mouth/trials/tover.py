#!/usr/bin/env python3
"""tover.py <stills dir> <tier> <view> <face>: how far the tongue's top stands over the tops of the two lower middle teeth
in the drawn picture, in px (B2296 (3): ka7 read the tongue 57 and 66 px over the lower teeth's tops in the laugh, on
the sheet's cells). Read on the part mask (builtmouth.py's palette); the teeth's columns as teethrow.py names them."""
import sys, numpy as np
from PIL import Image
d, t, v, f = sys.argv[1:5]; mid = {'front': 539.0, 'seat': 539.5}[v]; w = {'front': 30, 'seat': 15}[v]
m = np.array(Image.open(f"{d}/sal_{t}_{v}_{f}mask.png").convert('RGB')).astype(float)
lo = np.linalg.norm(m - np.array((150, 218, 84), float), axis=2) < 14; to = np.linalg.norm(m - np.array((243, 220, 98), float), axis=2) < 14
out = []
for nm, x0, x1 in (('picture-left', int(round(mid)) - w, int(round(mid))), ('picture-right', int(round(mid)), int(round(mid)) + w)):
    yl = np.nonzero(lo[:, x0:x1].any(1))[0]; yt = np.nonzero(to[:, x0:x1].any(1))[0]
    if not len(yl) or not len(yt): out.append(f"{nm} tooth: " + ('no lower row' if not len(yl) else 'no tongue') + ' in its columns'); continue
    tl = float(np.median([np.nonzero(lo[:, x])[0].min() for x in range(x0, x1) if lo[:, x].any()])); tt = float(np.median([np.nonzero(to[:, x])[0].min() for x in range(x0, x1) if to[:, x].any()]))
    out.append(f"{nm} tooth: its top y {tl:.0f}, the tongue's top y {tt:.0f}, the tongue {tl - tt:.0f} px over it; tongue px in its columns {int(to[:, x0:x1].sum())}")
print(f"TOVER {t} {v} {f}: " + '; '.join(out))
