#!/usr/bin/env python3
"""ctl_cmp.py <with.png> <without.png> <b5872 tip_f13.png> (B5902 (2)): the control pair's two stills against each other and against B5872's. Writes nothing."""
import sys, hashlib, numpy as np
from PIL import Image
f = sys.argv[1:4]; tag = ("with the script", "without it", "B5872's tip still"); sh = [hashlib.sha256(open(x, "rb").read()).hexdigest() for x in f]; im = [np.asarray(Image.open(x).convert("RGB")).astype(int) for x in f]
for t, s in zip(tag, sh): print(f"{t}: sha256 {s}")
for i, j in ((0, 1), (0, 2), (1, 2)):
    d = np.abs(im[i] - im[j]).max(2); ys, xs = np.nonzero(d)
    print(f"{tag[i]} against {tag[j]}: {'one sha256' if sh[i] == sh[j] else 'not one sha256'}; px that differ {len(xs):,} of {d.size:,}" + (f"; box x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}, greatest step {d.max()}" if len(xs) else ""))
