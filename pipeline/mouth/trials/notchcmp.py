#!/usr/bin/env python3
"""notchcmp.py <kind> [tier view]: B3011 (3): px over 8 between <kind> and fitB, and between <kind> and fitBU, in the whole close cell (crop 225,452,825,722 of
D2.10's frame 9, film, 13.3 degrees upright) and in the notch's box (x 120-267, y 100-204 of the cell)."""
import sys, numpy as np
from PIL import Image
k = sys.argv[1]; t = sys.argv[2] if len(sys.argv) > 2 else 'film'; v = sys.argv[3] if len(sys.argv) > 3 else 'front13.3'
C = {'front13.3': (225, 452, 825, 722), 'seat26.3': (386, 511, 686, 646)}[v]
def cell(k):
    im = Image.open(f'/tmp/mouth-proof/b2952/{k}/sal_{t}_{v}_D2.10_f9.png').convert('RGB').crop(C)
    return np.asarray(im if v == 'front13.3' else im.resize((600, 270), Image.NEAREST)).astype(int)
a, b, l = cell('fitB'), cell('fitBU'), cell(k); d = lambda p, q: np.abs(p - q).max(axis=2) > 8; box = (slice(100, 205), slice(120, 268))
print(f"{k} {t} {v}: against fitB {int(d(l, a).sum())} px over 8, {int(d(l, a)[box].sum())} in the notch's box; against fitBU {int(d(l, b).sum())} px, {int(d(l, b)[box].sum())} in the box; fitBU against fitB {int(d(b, a).sum())} px, {int(d(b, a)[box].sum())} in the box")
