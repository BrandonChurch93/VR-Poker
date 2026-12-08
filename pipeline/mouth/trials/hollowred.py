#!/usr/bin/env python3
"""hollowred.py <plain still> <part mask's still of the same view and face> [name]: B3080 (3) (lead, Dec 7, 2026, 7:22 PM MT), the row: "no px of part 5
with red over 50 in the two corner boxes at the laugh's still". Part 5 (the hollow) is read from the mask's still (maskhead.py: the hollow is drawn unlit
white, which the game shows as 239, 219, 219; a px within 14 of it), less its 1 px rim (the game's smoothing mixes a rim px with its neighbour, so a rim px
beside a lip reads as lip). The boxes are for the game's room on b29's view (the seat's eye, 13.3 degrees upright, 1280 x 720): the picture-left box is
Vince's head's builder's, x 430 to 560, y 410 to 530; the picture-right box is the same size at the other corner, set from the opening itself: its right
edge is the opening's last column (any of parts 1 to 5 in the mask) plus 10. HRBOXL / HRBOXR = x0,y0,x1,y1 name other boxes. One line: for each box the
hollow's px, those with red over 50, their median colour and where they stand; and the same over the whole still. Exit 1 when a box holds any."""
import sys, os, numpy as np
from PIL import Image
p = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(float); m = np.array(Image.open(sys.argv[2]).convert('RGB')).astype(float); name = sys.argv[3] if len(sys.argv) > 3 else sys.argv[1]
assert p.shape == m.shape, (p.shape, m.shape)
def near(c): return np.linalg.norm(m - np.array(c, float), axis=2) < 14
def core(a):
    q = a.copy(); q[1:] &= a[:-1]; q[:-1] &= a[1:]; q[:, 1:] &= a[:, :-1]; q[:, :-1] &= a[:, 1:]; return q
ho = core(near([239, 219, 219])); opening = near([239, 219, 219]) | near([255, 15, 19]) | near([156, 221, 86]) | near([242, 219, 102]) | near([255, 0, 255]) | near([246, 31, 228])
xs = np.nonzero(opening.any(0))[0]; x0o, x1o = (int(xs[0]), int(xs[-1])) if len(xs) else (0, 0)
bl = [int(v) for v in os.environ.get('HRBOXL', '430,410,560,530').split(',')]
br = [int(v) for v in os.environ['HRBOXR'].split(',')] if os.environ.get('HRBOXR') else [x1o + 10 - (bl[2] - bl[0]), bl[1], x1o + 10, bl[3]]
red = ho & (p[..., 0] > 50)
def say(box, label):
    x0, y0, x1, y1 = box; h = ho[y0:y1, x0:x1]; r = red[y0:y1, x0:x1]; n = int(r.sum())
    if not n: return f"{label} box x {x0}-{x1}, y {y0}-{y1}: hollow {int(h.sum())} px, red over 50: 0", 0
    ys, xx = np.nonzero(r); c = np.median(p[y0:y1, x0:x1][r], 0)
    return f"{label} box x {x0}-{x1}, y {y0}-{y1}: hollow {int(h.sum())} px, red over 50: {n} px, median {int(c[0])}, {int(c[1])}, {int(c[2])}, at x {x0 + xx.min()}-{x0 + xx.max()}, y {y0 + ys.min()}-{y0 + ys.max()}", n
a, na = say(bl, 'picture-left'); b, nb = say(br, 'picture-right')
print(f"HOLLOWRED {name}: opening x {x0o}-{x1o}; {a}; {b}; whole still: hollow {int(ho.sum())} px, red over 50: {int(red.sum())} px, hollow's median {', '.join(str(int(v)) for v in (np.median(p[ho], 0) if ho.any() else [0, 0, 0]))}; {'RED' if na + nb else 'none'}")
sys.exit(1 if na + nb else 0)
