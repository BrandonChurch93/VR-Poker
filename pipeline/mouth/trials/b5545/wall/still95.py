#!/usr/bin/env python3
# still95.py (B5545 (4)): BARS_w.md's (L1): two lit close stills at the laugh's peak (the carried file's, the made file's), read 1 to 1 (no scaling, no filter).
#   python3 still95.py <carried still png> <made still png> [<picture out png>]
import sys, numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert("RGB")).astype(int); b = np.asarray(Image.open(sys.argv[2]).convert("RGB")).astype(int); d = np.abs(a - b).max(2); box = (712, 340, 806, 541)
inb = np.zeros(d.shape, bool); inb[box[1]:box[3] + 1, box[0]:box[2] + 1] = True; big = d > 2; ys, xs = np.nonzero(big)
print(f"(L1) the stills: {a.shape[1]} x {a.shape[0]}; px that differ at all: {int((d > 0).sum())}; by more than 2 of 255: {int(big.sum())}, of which inside x {box[0]}..{box[2]}, y {box[1]}..{box[3]}: {int((big & inb).sum())}, OUTSIDE: {int((big & ~inb).sum())}" + (f"; they lie x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}; the greatest difference {int(d.max())}" if len(ys) else ""))
print(f"(L1) {'MET' if int((big & ~inb).sum()) == 0 else 'NOT MET'}")
la = a[369:380, 756:758].reshape(-1, 3); lb = b[369:380, 756:758].reshape(-1, 3); print(f"     the lump's 22 px (x 756..757, y 369..379): the carried still's middle RGB {np.median(la, 0).astype(int).tolist()}, the made still's {np.median(lb, 0).astype(int).tolist()}; of them differing by more than 2: {int(big[369:380, 756:758].sum())}")
if len(sys.argv) > 3:
    x0, y0, x1, y1 = 690, 320, 830, 560; S = 4   # the two crops side by side, each px shown 4 x 4 by nearest neighbour (no filter); the third panel: differing px in white
    ca = np.repeat(np.repeat(a[y0:y1, x0:x1], S, 0), S, 1); cb = np.repeat(np.repeat(b[y0:y1, x0:x1], S, 0), S, 1); cd = np.repeat(np.repeat(np.where(big[y0:y1, x0:x1, None], 255, 0) * np.ones(3, int), S, 0), S, 1)
    gap = np.full((ca.shape[0], 8, 3), 128); Image.fromarray(np.hstack([ca, gap, cb, gap, cd]).astype(np.uint8)).save(sys.argv[3]); print(f"     picture {sys.argv[3]}: still px x {x0}..{x1 - 1}, y {y0}..{y1 - 1}, each px shown 4 x 4 by nearest neighbour (no filter): the carried file, the made file, the px differing by more than 2 in white")
