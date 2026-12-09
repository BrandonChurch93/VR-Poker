#!/usr/bin/env python3
"""partscmp.py <label> <lit a> <parts a> <lit b> <parts b>: two draws of one frame (a = the base, b = the other). No draw. Px of each of the mouth's paints
in the two parts stills (every channel within 14 of the paint); px of the lit stills differing at all and by more than 8 with their box; px of the parts
stills differing with their box; and, of the px that are a mouth's paint in b and the skin's paint in a (and the other way), the count by paint and box."""
import sys, numpy as np
from PIL import Image
lab, la, pa, lb, pb = sys.argv[1:6]
L = lambda f: np.array(Image.open(f).convert('RGB')).astype(int)
A, MA, B, MB = L(la), L(pa), L(lb), L(pb)
PAL = {'upper row': (255, 15, 19), 'lower row': (156, 221, 86), 'tongue': (242, 219, 102), 'gum': (255, 39, 221), 'hollow': (239, 219, 219), 'skin': (208, 191, 191)}
near = lambda m, c: np.abs(m - np.array(c)).max(axis=2) < 14
box = lambda k: (lambda ys, xs: f"x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}")(*np.nonzero(k)) if k.any() else 'none'
print(f"{lab}: px by paint, base then other: " + '; '.join(f"{n} {int(near(MA, c).sum())} and {int(near(MB, c).sum())}" for n, c in PAL.items() if n != 'skin'))
d = np.abs(A - B).max(axis=2); dm = np.abs(MA - MB).max(axis=2)
print(f"   lit stills: px differing at all {int((d > 0).sum())}, by more than 8: {int((d > 8).sum())} ({box(d > 8)}), greatest {int(d.max())}; parts stills: px differing {int((dm > 0).sum())} ({box(dm > 0)})")
sa, sb = near(MA, PAL['skin']), near(MB, PAL['skin'])
for n, c in PAL.items():
    if n == 'skin': continue
    k1 = near(MB, c) & sa; k2 = near(MA, c) & sb
    if k1.any() or k2.any(): print(f"   {n}: px the skin's in the base and this paint in the other {int(k1.sum())} ({box(k1)}); this paint in the base and the skin's in the other {int(k2.sum())} ({box(k2)})")
