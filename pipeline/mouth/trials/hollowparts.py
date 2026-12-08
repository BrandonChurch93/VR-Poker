#!/usr/bin/env python3
"""hollowparts.py <lit still> <unlit still> <mask still> [name]: B3080 (3), by parts: for the hollow's px (part 5 of the mask, less its 1 px rim) in each corner
box of hollowred.py, split into those with red over 50 in the lit still and the rest: the px, the median colour lit, the median colour unlit (the paint alone:
unlithead.py, same frame, same eye), and the median of lit red over unlit red px by px (the light's share). Paint decides where the two groups' unlit medians
differ and their light's shares are alike; light decides where the unlit medians are alike and the shares differ."""
import sys, os, numpy as np
from PIL import Image
L, U, M = [np.array(Image.open(f).convert('RGB')).astype(float) for f in sys.argv[1:4]]; name = sys.argv[4] if len(sys.argv) > 4 else ''
def near(c): return np.linalg.norm(M - np.array(c, float), axis=2) < 14
def core(a):
    q = a.copy(); q[1:] &= a[:-1]; q[:-1] &= a[1:]; q[:, 1:] &= a[:, :-1]; q[:, :-1] &= a[:, 1:]; return q
ho = core(near([239, 219, 219])); op = near([239, 219, 219]) | near([255, 15, 19]) | near([156, 221, 86]) | near([242, 219, 102]) | near([255, 0, 255]) | near([246, 31, 228])
xs = np.nonzero(op.any(0))[0]; x1o = int(xs[-1]); bl = [430, 410, 560, 530]; br = [x1o + 10 - 130, 410, x1o + 10, 530]
def grp(a): 
    if not a.any(): return "0 px"
    l, u = L[a], U[a]; sh = np.median(l[:, 0] / np.maximum(u[:, 0], 1))
    return f"{int(a.sum())} px, lit {', '.join(str(int(v)) for v in np.median(l, 0))}, unlit {', '.join(str(int(v)) for v in np.median(u, 0))}, lit red over unlit red {sh:.2f}"
for label, (x0, y0, x1, y1) in (('picture-left', bl), ('picture-right', br), ('whole still', (0, 0, L.shape[1], L.shape[0]))):
    box = np.zeros_like(ho); box[y0:y1, x0:x1] = True; h = ho & box; r = h & (L[..., 0] > 50)
    print(f"HOLLOWPARTS {name} {label}: red over 50: {grp(r)} | the rest: {grp(h & ~r)}")
