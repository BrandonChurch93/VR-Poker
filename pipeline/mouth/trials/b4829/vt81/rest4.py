#!/usr/bin/env python3
"""rest4.py <base lit png> <trial lit png>: B4829 (4) bar 4. At rest: the px of the lit still that differ by over 8 in any channel between the base and the
trial, and how many of them lie outside the mouth's box (the box of the px that are not skin's paint and not the ground in either parts still's mouth
parts: upper row, lower row, tongue, gums, hollow; if none of those is in sight, the box is empty and every differing px is outside). Reads only."""
import sys, numpy as np
from PIL import Image
PAL = {'upper row': (255,15,19), 'lower row': (156,221,86), 'tongue': (242,219,102), 'gums': (255,39,221), 'hollow': (239,219,219)}
a, b = sys.argv[1:3]; A = np.asarray(Image.open(a).convert('RGB')).astype(int); B = np.asarray(Image.open(b).convert('RGB')).astype(int)
pa = np.asarray(Image.open(a.replace('.png', '.parts.png')).convert('RGB')).astype(int); pb = np.asarray(Image.open(b.replace('.png', '.parts.png')).convert('RGB')).astype(int)
d = np.abs(A - B).max(-1); m = d > 8; print('%s\n  against %s' % (a, b))
print('  size %dx%d; px differing at all %d; by over 8: %d; greatest difference %d; parts stills: px differing %d' % (A.shape[1], A.shape[0], int((d > 0).sum()), int(m.sum()), int(d.max()), int((np.abs(pa - pb).max(-1) > 0).sum())))
mouth = np.zeros(A.shape[:2], bool)
for n, c in PAL.items():
    k = (np.abs(pa - np.array(c)).max(-1) < 14) | (np.abs(pb - np.array(c)).max(-1) < 14); mouth |= k; print('    %-10s px in the base\'s parts still %5d, in the trial\'s %5d' % (n, int((np.abs(pa - np.array(c)).max(-1) < 14).sum()), int((np.abs(pb - np.array(c)).max(-1) < 14).sum())))
if mouth.any():
    y, x = np.where(mouth); box = np.zeros_like(mouth); box[y.min():y.max() + 1, x.min():x.max() + 1] = True
    print('  the mouth\'s box: x %d..%d, y %d..%d; px over 8 inside it %d, OUTSIDE it %d' % (x.min(), x.max(), y.min(), y.max(), int((m & box).sum()), int((m & ~box).sum())))
else: print('  no px of the mouth\'s parts in sight; px over 8 outside the mouth\'s box: %d' % int(m.sum()))
