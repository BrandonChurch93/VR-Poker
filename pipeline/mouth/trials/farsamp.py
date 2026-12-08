#!/usr/bin/env python3
"""farsamp.py [x,y ...]: B3742 (2), the rough tier's samples at the dots' px, read from farsamp.sh's stills (/tmp/mouth-proof/fardots/samp/{mask,nomask}/
vince_rough_cam13.3_cover<c>.png; c = all, 0.25, 0.5, 0.75, 0.25i, 0.5i, 0.75i: the page's own drawing with GL's SAMPLE_COVERAGE at that value, i = inverted).
For each cover: the px where the flat pair differs by more than T in a channel (T = 8 with all four samples; with fewer samples drawn the still is darker,
so the count is also printed at T = 2), the opening (the largest joined piece of them, holes filled, grown 2 px, taken from cover all), the px outside it;
then for each px named (default: the nine dots of cover all) the pair's greatest difference under each cover. Which samples a value keeps is the drawer's
choice (STATED of ANGLE: the first round(value x 4) samples, the rest when inverted); the print says only what the stills hold."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
D = '/tmp/mouth-proof/fardots/samp'; C = ['all', '0.25', '0.5', '0.75', '0.25i', '0.5i', '0.75i']
def L(k, c): return np.asarray(Image.open(f'{D}/{k}/vince_rough_cam13.3_cover{c}.png').convert('RGB')).astype(float)
dif = {c: np.abs(L('mask', c) - L('nomask', c)).max(2) for c in C}
f = dif['all'] > 8; l, n = ndi.label(f); s = ndi.sum(f, l, range(1, n + 1)); op = ndi.binary_dilation(ndi.binary_fill_holes(l == int(np.argmax(s)) + 1), iterations=2)
ys, xs = np.nonzero(f & ~op); dots = list(zip(xs.tolist(), ys.tolist()))
print(f"cover all: the pair differs at {int(f.sum())} px, the opening {int(op.sum())} px, dots outside it {len(dots)}: " + ' '.join(f'{x},{y}' for x, y in dots))
for c in C:
    m = L('mask', c); print(f"cover {c:5s}: the mask still's mean Lum {m.mean():6.1f} ({m.mean() / L('mask', 'all').mean():.2f} of cover all); pair differs over 8 at {int((dif[c] > 8).sum())} px, {int(((dif[c] > 8) & ~op).sum())} outside the opening; over 2 at {int((dif[c] > 2).sum())} px, {int(((dif[c] > 2) & ~op).sum())} outside: " + ' '.join(f'{x},{y}' for y, x in list(zip(*np.nonzero((dif[c] > 2) & ~op)))[:14]))
pts = [tuple(int(v) for v in a.split(',')) for a in sys.argv[1:]] or dots
print('px        ' + ' '.join(f'{c:>6s}' for c in C) + '   (the flat pair\'s greatest difference in a channel)')
for x, y in pts: print(f'{x:4d},{y:4d} ' + ' '.join(f'{dif[c][y, x]:6.0f}' for c in C) + '   mask rgb ' + ' '.join(f"{c}:{tuple(int(v) for v in L('mask', c)[y, x])}" for c in ('all', '0.25', '0.75i')))
