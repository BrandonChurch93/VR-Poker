#!/usr/bin/env python3
"""green_px2.py <plain.png> <painted.png> <out crop.png> <x0,y0,x1,y1> <the plain still of 8:43 AM> <out table.txt>: B6308 (4). green_px.py's counts
(green = G over R and B by 40 or more in the painted still and not in the plain one) and, beside the dark opening of this draw's own plain still
(luminance under 30 of 255 in the box), the dark opening of the plain still of 8:43 AM, where the lower row's weight was 0 and no lower tooth showed:
the green px on each, the green px within the 8:43 opening's span (between its highest and lowest dark px, column by column), and column by column
the green's top less the opening's lowest dark px (plus = the green begins under the opening). The table file holds every column. Reads only."""
import sys, numpy as np
from PIL import Image
L_ = lambda f: np.asarray(Image.open(f).convert('RGB')).astype(int)
A = L_(sys.argv[1]); im2 = Image.open(sys.argv[2]).convert('RGB'); B = np.asarray(im2).astype(int); R = L_(sys.argv[5])
box = tuple(int(v) for v in sys.argv[4].split(',')); inb = np.zeros(A.shape[:2], bool); inb[box[1]:box[3], box[0]:box[2]] = True
isg = lambda M: (M[..., 1] - M[..., 0] >= 40) & (M[..., 1] - M[..., 2] >= 40); lum = lambda M: 0.2126 * M[..., 0] + 0.7152 * M[..., 1] + 0.0722 * M[..., 2]
d = np.abs(A - B).max(axis=2) > 0; green = isg(B) & ~isg(A); LA, LR = lum(A), lum(R); darkA = (LA < 30) & inb; darkR = (LR < 30) & inb
print(f"stills {A.shape[1]} x {A.shape[0]}; the box x {box[0]} to {box[2]}, y {box[1]} to {box[3]}")
print(f"green px (the flat colour): {int(green.sum())} in the whole still; {int((green & inb).sum())} in the box; {int((green & ~inb).sum())} outside it; green px in the plain still {int(isg(A).sum())}")
print(f"px that differ between the plain and the painted still: {int(d.sum())}; of them not green {int((d & ~green).sum())}")
for nm, dk in (("this draw's plain still", darkA), ("the plain still of 8:43 AM", darkR)):
    print(f"the dark opening of {nm} (luminance under 30, in the box): {int(dk.sum())} px" + (f", x {np.nonzero(dk)[1].min()} to {np.nonzero(dk)[1].max()}, y {np.nonzero(dk)[0].min()} to {np.nonzero(dk)[0].max()}" if dk.any() else "") + f"; green px on it: {int((green & dk).sum())}")
span = np.zeros(A.shape[:2], bool)
for x in range(A.shape[1]):
    y = np.nonzero(darkR[:, x])[0]
    if len(y): span[y.min():y.max() + 1, x] = True
print(f"green px within the 8:43 opening's span (between its highest and lowest dark px, by column): {int((green & span).sum())}; green px on px that were lit and outside that span at 8:43 AM: {int((green & ~span).sum())}")
rows = []
if green.any():
    ys, xs = np.nonzero(green); cols = green.sum(axis=0)
    print(f"the green: x {xs.min()} to {xs.max()}, y {ys.min()} to {ys.max()}; columns {int((cols > 0).sum())}; the tallest column {int(cols.max())} px at x {int(cols.argmax())}; the median column {float(np.median(cols[cols > 0])):.1f} px; the plain still's luminance under the green: least {LA[green].min():.0f}, median {np.median(LA[green]):.0f}, greatest {LA[green].max():.0f}")
    for nm, dk in (("this draw's plain still", darkA), ("the plain still of 8:43 AM", darkR)):
        gap = [int(np.nonzero(green[:, x])[0].min()) - int(np.nonzero(dk[:, x])[0].max()) for x in range(A.shape[1]) if green[:, x].any() and dk[:, x].any()]
        if gap: print(f"by column against the opening of {nm}: columns with both green and dark {len(gap)}; the green's top less the opening's lowest dark px: least {min(gap)}, median {float(np.median(gap)):.0f}, greatest {max(gap)} px; columns where the top is at or over the opening's lowest dark px (0 or less): {sum(1 for g in gap if g <= 0)}")
    for x in range(A.shape[1]):
        if green[:, x].any():
            g = np.nonzero(green[:, x])[0]; a = np.nonzero(darkA[:, x])[0]; r = np.nonzero(darkR[:, x])[0]
            rows.append(f"{x} {g.min()} {g.max()} {len(g)} {a.max() if len(a) else 'none'} {r.max() if len(r) else 'none'} {g.min() - a.max() if len(a) else 'none'} {g.min() - r.max() if len(r) else 'none'}")
else: print("no green px: the flat colour shows nowhere in the still")
open(sys.argv[6], 'w').write("x green_top green_bottom green_px own_opening_lowest_dark 843_opening_lowest_dark top_less_own top_less_843\n" + "\n".join(rows) + "\n"); print(f"the table, every column: {sys.argv[6]} ({len(rows)} columns)")
e = np.abs(A - R).max(axis=2) > 0; print(f"this draw's plain still against the plain still of 8:43 AM: px that differ {int(e.sum())}, in the box {int((e & inb).sum())}; of the 8:43 dark opening's px, lit now (luminance 30 or more): {int((darkR & (LA >= 30)).sum())}")
c = im2.crop(box); c.resize((c.width * 3, c.height * 3), Image.NEAREST).save(sys.argv[3]); print(f"written: {sys.argv[3]} ({c.width * 3} x {c.height * 3}, the box at 3 times, nearest)")
