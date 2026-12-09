#!/usr/bin/env python3
"""specks.py <label=lit still> ...: B4900 (3), a trace, no mend. Lone dark px in the mouth: a px whose Lum (0.2126 R + 0.7152 G + 0.0722 B) is under 60 while
the median Lum of its 8 neighbours is over 100, inside the box of the mouth's paints (the parts still beside the lit one: upper row, lower row, tongue, gums,
hollow) grown by 12 px. For each: x, y, its lit colour, the part the parts still names at it, the parts of its 8 neighbours, and their lit median."""
import sys, numpy as np
from PIL import Image
from collections import Counter
PAL = {'skin': (208, 191, 191), 'upper row': (255, 15, 19), 'lower row': (156, 221, 86), 'tongue': (242, 219, 102), 'gums': (255, 39, 221), 'hollow': (239, 219, 219)}
def part(c):
    for n, p in PAL.items():
        if max(abs(int(a) - b) for a, b in zip(c, p)) < 14: return n
    return 'mixed' + str(tuple(int(v) for v in c))
for a in sys.argv[1:]:
    lab, p = a.split('=', 1); L = np.array(Image.open(p).convert('RGB')).astype(float); M = np.array(Image.open(p[:-4] + '.parts.png').convert('RGB')).astype(int)
    lum = L @ np.array([0.2126, 0.7152, 0.0722]); mouth = np.zeros(lum.shape, bool)
    for n in ('upper row', 'lower row', 'tongue', 'gums', 'hollow'):
        if n == 'hollow': continue
        mouth |= np.abs(M - np.array(PAL[n])).max(2) < 14
    ys, xs = np.nonzero(mouth); y0, y1, x0, x1 = ys.min() - 12, ys.max() + 13, xs.min() - 12, xs.max() + 13; out = []
    for y in range(y0, y1):
        for x in range(x0, x1):
            if lum[y, x] >= 60: continue
            nb = [(y + dy, x + dx) for dy in (-1, 0, 1) for dx in (-1, 0, 1) if dy or dx]
            if np.median([lum[q] for q in nb]) > 100: out.append((x, y, nb))
    print(f"{lab}: box x {x0}..{x1 - 1}, y {y0}..{y1 - 1}; lone dark px {len(out)}")
    for x, y, nb in out:
        print(f"   x {x}, y {y}: lit {tuple(int(v) for v in L[y, x])}, part {part(M[y, x])}; neighbours {dict(Counter(part(M[q]).split('(')[0] for q in nb))}, their lit median {[int(v) for v in np.median(np.array([L[q] for q in nb]), 0)]}")
