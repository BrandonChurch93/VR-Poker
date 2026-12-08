#!/usr/bin/env python3
"""rowparts.py <lit png> <unlit png> <mask png> [x0,y0,x1,y1]: B2935 (2): Sal's upper row's colour by parts. The same frame and eye three times: the game's
light (lit), the head's draw with its own material made unlit by unlithead.py (the paint: the picture times the points' colour, no light), and the part mask.
The row's px are the mask's upper-row px; the pale px are those of the lit still with Lum 120 or more and sat under 0.45 (salrow.py's rule). Printed: the
row's median colour lit and unlit over the same px, and the share lit/unlit a channel (the shade on it)."""
import sys, numpy as np
from PIL import Image
L, U, M = (np.array(Image.open(p).convert('RGB')).astype(float) for p in sys.argv[1:4])
d = np.linalg.norm(M - np.array([254, 14, 18.]), axis=2); row = d < 30
if len(sys.argv) > 4:
    x0, y0, x1, y1 = (int(v) for v in sys.argv[4].split(',')); b = np.zeros(row.shape, bool); b[y0:y1, x0:x1] = True; row &= b
w = np.array([0.2126, 0.7152, 0.0722]); lum = L @ w; mx = L.max(2); mn = L.min(2); sat = (mx - mn) / np.maximum(mx, 1)
pale = row & (lum >= 120) & (sat < 0.45)
for nm, m in (('all the row\'s px', row), ('its pale px', pale)):
    if not m.sum(): print(nm, '0 px'); continue
    a, b = np.median(L[m], axis=0), np.median(U[m], axis=0)
    print(f'{nm}: {m.sum()} px; lit median {a.round().astype(int).tolist()} Lum {a @ w:.0f}; unlit (the paint) median {b.round().astype(int).tolist()} Lum {b @ w:.0f}; lit over unlit a channel {(a / np.maximum(b, 1)).round(2).tolist()}')
