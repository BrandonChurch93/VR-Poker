#!/usr/bin/env python3
"""fardots_any.py <mask.png> <nomask.png>: the dots' count of fardots.py's flat pair on any two stills (for a pair drawn at another tier, whose file names
fardots.py does not look for): the piece shows = the two differ by more than 8 in a channel; the opening = by opening.py's one rule, B3787: every joined piece of
that of 50 px or more (8 ways), holes filled, grown 2 px; a dot = a px where the piece shows outside the opening. Printed: the three counts and the dots' places (first 24) with the
mask's colour at each."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from opening import opening
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int); b = np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(int); shows = np.abs(a - b).max(2) > 8
lab, n = nd.label(shows, structure=np.ones((3, 3)))
if n == 0: print('the piece shows at 0 px'); sys.exit(0)
op, taken = opening(shows); dots = shows & ~op; ys, xs = np.nonzero(dots)
print(f"{sys.argv[1]}: the opening {int(op.sum())} px (joined pieces of 50 px or more: {taken}); the piece shows at {int(shows.sum())} px in {n} joined pieces; DOTS outside the opening {int(dots.sum())} px: " + ' '.join(f"{x},{y}={tuple(a[y, x].tolist())}" for x, y in list(zip(xs.tolist(), ys.tolist()))[:24]))
