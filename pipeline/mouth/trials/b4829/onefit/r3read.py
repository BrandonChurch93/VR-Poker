#!/usr/bin/env python3
"""r3read.py <control lit png> <fit lit png>: B4829 (1) (r3). Counts the px of the lit still that differ by over 8 (greatest of the three channels) between
the fit without the turn and the fit with it, and says on which part each lies, read from the two parts stills beside them (<name>.parts.png).
A px is 'in the gums' when it is the gums' paint in either parts still; 'beside' when a gums' px is within 1 px of it. Lower gum = gums' px below the
lower row's middle height in the same still. Reads only."""
import sys, numpy as np
from PIL import Image
PAL = {'skin': (208,191,191), 'upper row': (255,15,19), 'lower row': (156,221,86), 'tongue': (242,219,102), 'gums': (255,39,221), 'hollow': (239,219,219)}
def part(im):
    out = np.full(im.shape[:2], -1, int)
    for k, (n, c) in enumerate(PAL.items()): out[(np.abs(im[..., :3].astype(int) - np.array(c)).max(-1) <= 6)] = k
    return out
a, b = sys.argv[1], sys.argv[2]
A = np.asarray(Image.open(a).convert('RGB')).astype(int); B = np.asarray(Image.open(b).convert('RGB')).astype(int)
pa = part(np.asarray(Image.open(a.replace('.png', '.parts.png')).convert('RGB'))); pb = part(np.asarray(Image.open(b.replace('.png', '.parts.png')).convert('RGB')))
d = np.abs(A - B).max(-1); m = d > 8; names = list(PAL)
print('%s\n  against %s' % (a, b)); print('  size %dx%d; px differing at all %d; by over 8: %d; greatest difference %d' % (A.shape[1], A.shape[0], int((d > 0).sum()), int(m.sum()), int(d.max())))
g = (pa == 4) | (pb == 4); lo = (pa == 2) | (pb == 2)
ys = np.where(lo)[0]; mid = ys.mean() if len(ys) else None
gl = g & (np.arange(A.shape[0])[:, None] > mid) if mid is not None else g
ring = np.zeros_like(gl)
for dy in (-1, 0, 1):
    for dx in (-1, 0, 1): ring |= np.roll(np.roll(gl, dy, 0), dx, 1)
print('  of the px over 8: in the lower gum %d; within 1 px of it %d; elsewhere %d' % (int((m & gl).sum()), int((m & ring & ~gl).sum()), int((m & ~ring).sum())))
for k, n in enumerate(names): print('    control part %-10s %4d   fit part %-10s %4d' % (n, int((m & (pa == k)).sum()), n, int((m & (pb == k)).sum())))
print('    no part (mixed edge px) control %d, fit %d' % (int((m & (pa == -1)).sum()), int((m & (pb == -1)).sum())))
pm = pa != pb; print('  parts stills: px whose part differs %d' % int(pm.sum()))
if m.any():
    y, x = np.where(m); print('  box of the px over 8: x %d..%d, y %d..%d' % (x.min(), x.max(), y.min(), y.max()))
