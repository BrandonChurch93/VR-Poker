#!/usr/bin/env python3
"""stillsby.py <label> <base lit still> <trial lit still>: B4932 (b). The px of two stills of one view (each with its flat part colours beside it,
<name>.parts.png) that differ, by the part the px carries in the base and in the trial: (1) the parts stills: px whose part differs, as base part -> trial
part, with the box; (2) the lit stills: px differing by over 8 in any channel, by the trial's part, with the box and the greatest step for each part."""
import sys, numpy as np
from PIL import Image
from collections import Counter
PAL = {'skin': (208, 191, 191), 'upper row': (255, 15, 19), 'lower row': (156, 221, 86), 'tongue': (242, 219, 102), 'gums': (255, 39, 221), 'hollow': (239, 219, 219)}
def rd(p): return np.array(Image.open(p).convert('RGB')).astype(int)
def parts(m):
    o = np.full(m.shape[:2], 'mixed', dtype=object)
    for n, c in PAL.items(): o[np.abs(m - np.array(c)).max(2) < 14] = n
    return o
lab, fa, fb = sys.argv[1:4]; A, B = rd(fa), rd(fb); pa, pb = parts(rd(fa[:-4] + '.parts.png')), parts(rd(fb[:-4] + '.parts.png'))
d = pa != pb; ys, xs = np.nonzero(d); print(f"{lab}: px whose part differs {int(d.sum())}" + (f" (x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}): " + ', '.join(f"{a} -> {b} {n}" for (a, b), n in Counter(zip(pa[d], pb[d])).most_common()) if d.any() else ''))
st = np.abs(A - B).max(2); e = st > 8; print(f"   lit px differing by over 8: {int(e.sum())}")
for n in list(PAL) + ['mixed']:
    m = e & (pb == n)
    if m.any(): ys, xs = np.nonzero(m); print(f"      the trial's {n}: {int(m.sum())} px, x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}, greatest step {int(st[m].max())}")
