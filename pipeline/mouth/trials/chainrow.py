#!/usr/bin/env python3
"""chainrow.py <still a> <still b> [more pairs...]: B2237 (3). Px of two stills of one view that differ by more than 8 levels in any channel: how many, their box,
and how many columns they span. Between a still without --noChain and one with it, the px are the chain's (and what stood behind it); between two stills without
the flag the count is the draw's own noise."""
import sys, numpy as np
from PIL import Image
a = sys.argv[1:]
for i in range(0, len(a) - 1, 2):
    p, q = (np.array(Image.open(f).convert('RGB')).astype(int) for f in a[i:i + 2])
    d = (abs(p - q).max(2) > 8); ys, xs = np.nonzero(d)
    print(f'{a[i].split("/")[-1]} against {a[i + 1].split("/")[-1]}: {int(d.sum())} px differ' + (f'; box x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}; {len(np.unique(xs))} columns' if d.sum() else ''))
