#!/usr/bin/env python3
"""outside.py <label> <still A> <still B>: B4603 (A), bar (d): two lit stills through one camera (each with its parts picture beside it,
<still>.parts.png). Printed: whether the two parts pictures are the same px; the px of the lit stills that differ at all and by more than
8 levels in any of R, G, B (rq3's measure on m353), counted inside the lower row's px of the parts picture and outside them; for the px
outside: their box, the greatest difference, and their count by part. No file is written; the print is the record."""
import sys, numpy as np
from PIL import Image
label, fa, fb = sys.argv[1:4]
A = np.asarray(Image.open(fa).convert("RGB")).astype(int); B = np.asarray(Image.open(fb).convert("RGB")).astype(int)
PA = np.asarray(Image.open(fa.replace(".png", ".parts.png")).convert("RGB")).astype(int); PB = np.asarray(Image.open(fb.replace(".png", ".parts.png")).convert("RGB")).astype(int)
NAMES = {"skin": (208, 191, 191), "upper row": (252, 13, 16), "lower row": (156, 221, 86), "tongue": (242, 219, 102), "gum": (252, 13, 252), "lining": (239, 219, 219)}
dist = np.stack([np.abs(PA - np.array(c)).sum(2) for c in NAMES.values()], 0); best = dist.argmin(0); ok = dist.min(0) <= 45
masks = {k: ok & (best == i) for i, k in enumerate(NAMES)}; masks["other"] = ~ok; low = masks["lower row"]
d = np.abs(A - B).max(2)
print(f"{label}: parts pictures: px that differ {int((np.abs(PA - PB).max(2) > 0).sum())}; lower row's px {int(low.sum())}")
print(f"{label}: lit stills: px that differ at all {int((d > 0).sum())} (inside the lower row's px {int(((d > 0) & low).sum())}, outside {int(((d > 0) & ~low).sum())}); by more than 8 levels {int((d > 8).sum())} (inside {int(((d > 8) & low).sum())}, outside {int(((d > 8) & ~low).sum())})")
for thr in (0, 8):
    m = (d > thr) & ~low
    if m.any():
        ys, xs = np.nonzero(m)
        print(f"{label}: outside, over {thr} levels: box x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}, greatest difference {int(d[m].max())}; by part: " + "; ".join(f"{k} {int((mm & m).sum())}" for k, mm in masks.items() if (mm & m).any()))
