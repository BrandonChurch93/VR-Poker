#!/usr/bin/env python3
"""SCRATCH tilt.py <name=lit.png[,mask.png]> ...: the upper row as lit (Lum over 100, green over 0.7 of red, the px that hang together with a px of its middle tooth; the corners' rule (7) of
tests/world.donnie.mouthpage): by tenth of its columns at the left end, the middle and the right end: the mean y of the row's top px, of its lowest px and of their middle; and the ends against
each other. The copy of F3 (/tmp/don/f3copy.png, box 1640,440,1960,658) by the same rule first. y grows down the picture; "right over left" = the right end's y less the left end's (minus: the right end stands higher)."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
def read(name, im, seed):
    R, G, B = im[..., 0], im[..., 1], im[..., 2]; L = 0.2126 * R + 0.7152 * G + 0.0722 * B
    t = (L > 100) & (G > 0.70 * R); lab, _ = ndimage.label(t)
    if not lab[seed]: print(name, 'no row at the seed'); return
    t = lab == lab[seed]; xs = np.where(t.any(0))[0]; n = len(xs); k = max(1, round(n * 0.1)); a = (n - k) // 2
    top = np.array([np.where(t[:, x])[0][0] for x in xs], float); bot = np.array([np.where(t[:, x])[0][-1] for x in xs], float); mid = (top + bot) / 2
    f = lambda v: (v[:k].mean(), v[a:a + k].mean(), v[-k:].mean())
    (tl, tm, tr), (bl, bm, br), (ml, mm, mr) = f(top), f(bot), f(mid)
    print('%s: row on x %d to %d (%d columns, a tenth %d); top y left %.1f middle %.1f right %.1f; lowest y %.1f %.1f %.1f; middle y %.1f %.1f %.1f; right over left: top %+.1f, lowest %+.1f, middle %+.1f px; ends over the middle (middle y): left %+.1f right %+.1f' % (name, xs[0], xs[-1], n, k, tl, tm, tr, bl, bm, br, ml, mm, mr, tr - tl, br - bl, mr - ml, ml - mm, mr - mm))
c = np.asarray(Image.open('/tmp/don/f3copy.png').convert('RGB').crop((1640, 440, 1960, 658))).astype(float); read('copy of F3', c, (66, 155))
for arg in sys.argv[1:]:
    name, p = arg.split('='); lit, mask = p.split(',')
    im = np.asarray(Image.open(lit).convert('RGB').crop((642, 443, 962, 661))).astype(float); M = np.asarray(Image.open(mask).convert('RGB').crop((642, 443, 962, 661))).astype(float)
    T = (0.2126 * M[..., 0] + 0.7152 * M[..., 1] + 0.0722 * M[..., 2]) > 127; T[130:] = False; ys, xs = np.where(T); cx = int(np.median(xs)); col = np.where(T[:, cx])[0]; read(name, im, (int((col[0] + col[-1]) // 2), cx))
