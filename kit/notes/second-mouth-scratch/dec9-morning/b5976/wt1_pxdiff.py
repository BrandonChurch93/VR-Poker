#!/usr/bin/env python3
"""SCRATCH wt1_pxdiff.py <dir> <tier>: bar (f) of the trial wt1 (B5976 (4c)). Each trial still against the base's of the same frame: px that differ in all, and
outside the mouth's box (the s113 sheet's row boxes: 642,443,962,661 at 26.3 degrees; 660,341,980,559 at 70). Also twb against base."""
import sys, glob, os, numpy as np
from PIL import Image
d = sys.argv[1]; T = sys.argv[2]; BOX = {'26.3': (642, 443, 962, 661), '70': (660, 341, 980, 559)}
for b in sorted(glob.glob(d + '/base_%s_*.png' % T)):
    fr = os.path.basename(b)[len('base_%s_' % T):-4]; x0, y0, x1, y1 = BOX[fr.split('seat')[1]]; A = np.asarray(Image.open(b).convert('RGBA')).astype(int)
    for k in ('wt1', 'twb'):
        p = '%s/%s_%s_%s.png' % (d, k, T, fr)
        if not os.path.exists(p): continue
        B = np.asarray(Image.open(p).convert('RGBA')).astype(int); df = (A != B).any(2); out = df.copy(); out[y0:y1, x0:x1] = False; ys, xs = np.nonzero(out)
        print('%s against base, %s: px that differ %d; outside the box %s: %d%s; greatest step in a channel %d' % (k, fr, int(df.sum()), [x0, y0, x1, y1], int(out.sum()), '' if not out.sum() else ' (x %d to %d, y %d to %d)' % (xs.min(), xs.max(), ys.min(), ys.max()), int(np.abs(A - B).max())))
