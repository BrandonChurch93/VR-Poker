#!/usr/bin/env python3
"""lines_px.py <plain.png> <painted.png> <out crop.png> [<the still of 8:28 AM>]: B6281 (3). The px of the flat colour = the px that differ between the plain
still and the still with the lower row drawn flat (the same world, tick, eye; nothing else changed). Prints: how many px differ at all and by more than 8 in
a channel; of those how many lie in the mouth's box (x 330 to 700, y 510 to 630, the box of the 8:28 still's crop) and how many outside; how many of them
are green (G over R and B by 40 or more) in the painted still; their box, the columns they stand in, the tallest column; the painted px's colours.
Writes the box of the painted still at 3 times, nearest. With a fourth file: whether the plain still is the same picture as that one. Reads only."""
import sys, numpy as np
from PIL import Image
A = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int); im2 = Image.open(sys.argv[2]).convert('RGB'); B = np.asarray(im2).astype(int)
d = np.abs(A - B).max(axis=2); any_, big = d > 0, d > 8
box = (330, 510, 700, 630); inb = np.zeros(d.shape, bool); inb[box[1]:box[3], box[0]:box[2]] = True
green = (B[..., 1] - B[..., 0] >= 40) & (B[..., 1] - B[..., 2] >= 40)
print(f"stills {A.shape[1]} x {A.shape[0]}; px that differ at all {int(any_.sum())}; by more than 8 in a channel {int(big.sum())}")
print(f"of those that differ at all: in the mouth's box (x {box[0]} to {box[2]}, y {box[1]} to {box[3]}) {int((any_ & inb).sum())}, outside it {int((any_ & ~inb).sum())}")
print(f"green px in the painted still (G over R and B by 40 or more): {int(green.sum())}; of them in the box {int((green & inb).sum())}; green px in the plain still: {int(((A[..., 1] - A[..., 0] >= 40) & (A[..., 1] - A[..., 2] >= 40)).sum())}")
if any_.any():
    ys, xs = np.nonzero(any_); cols = any_.sum(axis=0); print(f"the differing px: x {xs.min()} to {xs.max()}, y {ys.min()} to {ys.max()}; columns holding one or more {int((cols > 0).sum())}; the tallest column {int(cols.max())} px at x {int(cols.argmax())}; the median of the columns that hold any {float(np.median(cols[cols > 0])):.1f} px")
    u, c = np.unique(B[any_].reshape(-1, 3), axis=0, return_counts=True); o = np.argsort(-c)[:6]
    print("the painted still's colours on those px, the six most common: " + "; ".join(f"({u[i][0]}, {u[i][1]}, {u[i][2]}) x {c[i]}" for i in o))
    L = 0.2126 * A[..., 0] + 0.7152 * A[..., 1] + 0.0722 * A[..., 2]; print(f"the plain still's luminance on those px: least {L[any_].min():.0f}, median {np.median(L[any_]):.0f}, greatest {L[any_].max():.0f} of 255")
else: print("no px differs: the flat colour shows nowhere in the still")
c = im2.crop(box); c.resize((c.width * 3, c.height * 3), Image.NEAREST).save(sys.argv[3]); print(f"written: {sys.argv[3]} ({c.width * 3} x {c.height * 3}, the box at 3 times, nearest)")
if len(sys.argv) > 4:
    C = np.asarray(Image.open(sys.argv[4]).convert('RGB')).astype(int); e = np.abs(A - C).max(axis=2); print(f"the plain still against the still of 8:28 AM: px that differ {int((e > 0).sum())}, by more than 8 {int((e > 8).sum())}")
