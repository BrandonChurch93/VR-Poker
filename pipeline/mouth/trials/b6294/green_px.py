#!/usr/bin/env python3
"""green_px.py <plain.png> <painted.png> <out crop.png> <x0,y0,x1,y1> [<a still to hold the plain one against>]: B6294 (3). Counts the px of the flat
colour (green: G over R and B by 40 or more in the painted still and not so in the plain one) in the box and in the whole still; the px that differ
between the two stills and are not green; where the green lies against the mouth's dark opening of the plain still (luminance under 30 of 255, in the
box): how many green px lie on the opening and how many on lit px, and, column by column, how far the green's top stands under the opening's lower
edge (px; plus = under the edge, behind what is lit there). Writes the box of the painted still at 3 times, nearest. Reads only."""
import sys, numpy as np
from PIL import Image
A = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int); im2 = Image.open(sys.argv[2]).convert('RGB'); B = np.asarray(im2).astype(int)
box = tuple(int(v) for v in sys.argv[4].split(',')); inb = np.zeros(A.shape[:2], bool); inb[box[1]:box[3], box[0]:box[2]] = True
isg = lambda M: (M[..., 1] - M[..., 0] >= 40) & (M[..., 1] - M[..., 2] >= 40)
d = np.abs(A - B).max(axis=2) > 0; green = isg(B) & ~isg(A); L = 0.2126 * A[..., 0] + 0.7152 * A[..., 1] + 0.0722 * A[..., 2]; dark = (L < 30) & inb
print(f"stills {A.shape[1]} x {A.shape[0]}; the box x {box[0]} to {box[2]}, y {box[1]} to {box[3]}")
print(f"green px (the flat colour): {int(green.sum())} in the whole still; {int((green & inb).sum())} in the box; {int((green & ~inb).sum())} outside it; green px in the plain still {int(isg(A).sum())}")
print(f"px that differ between the two stills: {int(d.sum())}; of them not green {int((d & ~green).sum())} (in the box {int((d & ~green & inb).sum())}, outside {int((d & ~green & ~inb).sum())})")
if (d & ~green).any() and (d & ~green).sum() <= 12:
    ys, xs = np.nonzero(d & ~green); print("  the px not green: " + "; ".join(f"({x}, {y}) plain {tuple(A[y, x])} painted {tuple(B[y, x])}" for x, y in zip(xs, ys)))
print(f"the plain still's dark opening in the box (luminance under 30): {int(dark.sum())} px" + (f", x {np.nonzero(dark)[1].min()} to {np.nonzero(dark)[1].max()}, y {np.nonzero(dark)[0].min()} to {np.nonzero(dark)[0].max()}" if dark.any() else ""))
if green.any():
    ys, xs = np.nonzero(green); cols = green.sum(axis=0); u, c = np.unique(B[green].reshape(-1, 3), axis=0, return_counts=True); o = np.argsort(-c)[:4]
    print(f"the green: x {xs.min()} to {xs.max()}, y {ys.min()} to {ys.max()}; columns {int((cols > 0).sum())}; the tallest column {int(cols.max())} px at x {int(cols.argmax())}; the median column {float(np.median(cols[cols > 0])):.1f} px; colours " + "; ".join(f"({u[i][0]}, {u[i][1]}, {u[i][2]}) x {c[i]}" for i in o))
    print(f"green px on the plain still's dark opening: {int((green & dark).sum())}; on lit px (luminance 30 or more): {int((green & (L >= 30)).sum())}; the plain still's luminance under the green: least {L[green].min():.0f}, median {np.median(L[green]):.0f}, greatest {L[green].max():.0f}")
    gap = [int(np.nonzero(green[:, x])[0].min()) - int(np.nonzero(dark[:, x])[0].max()) for x in range(A.shape[1]) if green[:, x].any() and dark[:, x].any()]
    if gap: print(f"columns that hold both green and dark opening: {len(gap)}; the green's top less the opening's lowest dark px: least {min(gap)}, median {float(np.median(gap)):.0f}, greatest {max(gap)} px (plus = the green begins under the opening)")
else: print("no green px: the flat colour shows nowhere in the still")
c = im2.crop(box); c.resize((c.width * 3, c.height * 3), Image.NEAREST).save(sys.argv[3]); print(f"written: {sys.argv[3]} ({c.width * 3} x {c.height * 3}, the box at 3 times, nearest)")
if len(sys.argv) > 5:
    C = np.asarray(Image.open(sys.argv[5]).convert('RGB')).astype(int); e = np.abs(A - C).max(axis=2); print(f"the plain still against {sys.argv[5]}: px that differ {int((e > 0).sum())}")
