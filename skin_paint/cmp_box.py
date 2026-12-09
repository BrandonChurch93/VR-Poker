#!/usr/bin/env python3
# cmp_box.py <a.png> <b.png> [x0 y0 x1 y1]   mean colour of a box in two stills of one size, at full size and at 480 x 270, and px over 8 apart
import sys
from PIL import Image
import numpy as np
a = Image.open(sys.argv[1]).convert('RGB'); b = Image.open(sys.argv[2]).convert('RGB')
A = np.asarray(a).astype(int); B = np.asarray(b).astype(int)
print('size', a.size, b.size)
d = np.abs(A - B).max(axis=2)
ys, xs = np.nonzero(d > 8)
print('whole still: px over 8 apart', int((d > 8).sum()), 'of', d.size, '; px that differ at all', int((d > 0).sum()))
if len(xs): print('  extent of px over 8 apart: x', xs.min(), '..', xs.max(), ' y', ys.min(), '..', ys.max())
if len(sys.argv) >= 7:
    x0, y0, x1, y1 = map(int, sys.argv[3:7])
    bx = lambda M: M[y0:y1, x0:x1]
    n = (y1 - y0) * (x1 - x0)
    print('box [%d,%d,%d,%d] %d px' % (x0, y0, x1, y1, n))
    print('  mean a', np.round(bx(A).reshape(-1, 3).mean(0), 1).tolist(), ' mean b', np.round(bx(B).reshape(-1, 3).mean(0), 1).tolist())
    print('  px over 8 apart in box', int((bx(d) > 8).sum()), 'of', n, '; max apart', int(bx(d).max()))
    s = (480, 270); f = a.size[0] / 480.0
    a2 = np.asarray(a.resize(s, Image.BOX)).astype(int); b2 = np.asarray(b.resize(s, Image.BOX)).astype(int)
    q = [int(round(v / f)) for v in (x0, y0, x1, y1)]
    print('  at 480x270 box', q, 'mean a', np.round(a2[q[1]:q[3], q[0]:q[2]].reshape(-1, 3).mean(0), 1).tolist(), ' mean b', np.round(b2[q[1]:q[3], q[0]:q[2]].reshape(-1, 3).mean(0), 1).tolist())
