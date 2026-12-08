#!/usr/bin/env python3
"""hpboxes.py <base.png> <trial.png> name=x0,y0,x1,y1 ... : px that differ by more than 8 in a channel between two stills of one frame, counted in the named
boxes (px of the still) and outside all of them, with the greatest difference in each (B3787 (a): the boxes on each man are both eyes, the hairline, the
collar's rim, the thing at the lips). A px is counted once, in the first box named that holds it. The boxes are set by eye on the base still and written in the README beside the counts. Exit 1 if any box holds a px."""
import sys, numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int); b = np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(int); d = np.abs(a - b).max(2); m = d > 8; left = m.copy(); bad = 0
print(f'px over 8 in the whole still: {int(m.sum())} (greatest {int(d.max())})')
for s in sys.argv[3:]:
    n, r = s.split('='); x0, y0, x1, y1 = map(int, r.split(',')); k = left[y0:y1, x0:x1].copy(); bad += int(k.sum()); left[y0:y1, x0:x1] = False
    print(f'  {n} ({x0},{y0} to {x1},{y1}): {int(k.sum())} px' + (f', greatest {int(d[y0:y1, x0:x1][k].max())}' if k.any() else ''))
print(f'  outside the boxes: {int(left.sum())} px'); sys.exit(1 if bad else 0)
