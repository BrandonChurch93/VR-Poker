#!/usr/bin/env python3
"""cellshare.py <still.png> <x0,y0,x1,y1> [--mask out.png]: B3940, from a drawn cell: the lower row's seen width as a share of the upper row's seen width, in px.
In the box (set so that the cigar's band is outside it), a px is tooth-pale by four rules (Lum over 100 / 90 / 80 / 70 with saturation (max-min)/max under
0.38 / 0.40 / 0.42 / 0.44: in the night's warm light the teeth of the drawn cells lie at saturation 0.25 to 0.40 and the skin from 0.45 up, counted on RU2's two close cells); the opening's dark is the largest joined piece with Lum under 60; a joined pale piece of 6 px or more that stands within 6 px of the
dark is upper row where its middle lies over the middle of the dark in its own columns, lower row where under it. Printed for each rule: each row's columns
(width), median and greatest height, its ends, and the two shares. --mask writes the box with one rule's (--rule 1..4, the third if not said) upper row green and lower row red. No draw."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
src = sys.argv[1]; box = tuple(int(v) for v in sys.argv[2].split(','))
im = Image.open(src).convert('RGB').crop(box); a = np.asarray(im).astype(float); lum = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]; sat = (a.max(2) - a.min(2)) / np.maximum(a.max(2), 1)
dark = lum < 60; l, n = ndi.label(dark); big = l == (1 + int(np.argmax(ndi.sum(dark, l, range(1, n + 1))))); grown = ndi.binary_dilation(big, iterations=6)
yy = np.arange(big.shape[0])[:, None] * np.ones((1, big.shape[1])); colmid = np.where(big.any(0), (yy * big).sum(0) / np.maximum(big.sum(0), 1), np.nan)
print(f"{src} box {box}: the opening's dark {int(big.sum())} px over {int(big.any(0).sum())} columns")
RULES = ((100, 0.38), (90, 0.40), (80, 0.42), (70, 0.44)); MASK = RULES[int(sys.argv[sys.argv.index('--rule') + 1]) - 1] if '--rule' in sys.argv else RULES[2]
for L, S in RULES:
    pale = (lum > L) & (sat < S); l2, n2 = ndi.label(pale, np.ones((3, 3))); up = np.zeros_like(pale); lo = np.zeros_like(pale)
    for i, sl in enumerate(ndi.find_objects(l2)):
        m = l2[sl] == i + 1
        if m.sum() < 6 or not (grown[sl] & m).any(): continue
        cy = sl[0].start + np.nonzero(m)[0].mean(); cm = colmid[sl[1]]; cm = cm[~np.isnan(cm)]
        if not len(cm): continue
        (up if cy < cm.mean() else lo)[sl] |= m
    def say(m):
        cols = m.sum(0); c = np.nonzero(cols)[0]
        if not len(c): return 0, 0.0, 0, 'none'
        return len(c), float(np.median(cols[c])), int(cols.max()), f"x {c.min() + box[0]} to {c.max() + box[0]}, {int(m.sum())} px"
    wu, hu, gu, su = say(up); wl, hl, gl, sl_ = say(lo)
    print(f"  Lum over {L}, saturation under {S}: upper row {wu} columns, height median {hu:g} greatest {gu}, {su} | lower row {wl} columns, height median {hl:g} greatest {gl}, {sl_} | width share {(wl / wu if wu else float('nan')):.3f}, height share {(hl / hu if hu else float('nan')):.3f}")
    if (L, S) == MASK and '--mask' in sys.argv:
        o = np.asarray(im).copy(); o[up] = (0, 220, 0); o[lo] = (230, 0, 0); Image.fromarray(o).resize((o.shape[1] * 2, o.shape[0] * 2), Image.NEAREST).save(sys.argv[sys.argv.index('--mask') + 1])
