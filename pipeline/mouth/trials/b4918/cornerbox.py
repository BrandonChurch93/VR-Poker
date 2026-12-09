#!/usr/bin/env python3
"""cornerbox.py <lit still> <x0> <y0> <x1> <y1>: the px of a box by the part the flat part colours name (<name>.parts.png) and by Lum class (under 40,
40 to 80, 80 to 120, over 120); and, along each row of px in the box, the dark runs (Lum under 45, 1 to 6 px wide) that stand between lighter px on both
sides (a slit between fins), counted by the part of the run's px. A print, no mend, no draw."""
import sys, numpy as np
from PIL import Image
from collections import Counter
PAL = {'skin': (208, 191, 191), 'upper row': (255, 15, 19), 'lower row': (156, 221, 86), 'tongue': (242, 219, 102), 'gums': (255, 39, 221), 'hollow': (239, 219, 219)}
def part(c):
    for n, p in PAL.items():
        if max(abs(int(a) - q) for a, q in zip(c, p)) < 14: return n
    return 'mixed'
f = sys.argv[1]; x0, y0, x1, y1 = map(int, sys.argv[2:6]); L = np.array(Image.open(f).convert('RGB')).astype(float); M = np.array(Image.open(f[:-4] + '.parts.png').convert('RGB')).astype(int); lum = L @ np.array([0.2126, 0.7152, 0.0722])
print(f"{f.split('/')[-2]}/{f.split('/')[-1]}, box x {x0}..{x1}, y {y0}..{y1}: px by part {dict(Counter(part(M[y, x]) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)))}")
for lo, hi in ((0, 40), (40, 80), (80, 120), (120, 256)): print(f"   Lum {lo} to {hi}: {dict(Counter(part(M[y, x]) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1) if lo <= lum[y, x] < hi))}")
slit = Counter(); rows = 0; most = 0
for y in range(y0, y1 + 1):
    d = lum[y, x0:x1 + 1] < 45; x = 0; n = 0
    while x < len(d):
        if d[x]:
            e = x
            while e + 1 < len(d) and d[e + 1]: e += 1
            if x > 0 and e < len(d) - 1 and e - x + 1 <= 6 and lum[y, x0 + x - 1] >= 60 and lum[y, x0 + e + 1] >= 60:
                n += 1
                for q in range(x, e + 1): slit[part(M[y, x0 + q])] += 1
            x = e + 1
        else: x += 1
    rows += n > 0; most = max(most, n)
print(f"   rows of px holding a dark run of 1 to 6 px between lighter px: {rows} of {y1 - y0 + 1}; the most in one row {most}; the runs' px by part {dict(slit)}")
