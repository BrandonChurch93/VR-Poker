#!/usr/bin/env python3
# partsmap.py <lit still> <parts still> <x0,y0,x1,y1> [step]: B5188 (6): a letter map of a box: left the parts still's paint (s skin, the head's part 0; U upper row;
# L lower row; T tongue; G gums; H hollow; = the lit still's own colour, so no mesh of the head file; ? an edge blend), right the lit still's luminance as one
# hex digit of 16 levels (0 darkest), and red (R of RGB over twice G and over 70) as a capital letter.
import sys
import numpy as np
from PIL import Image
l = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(int); p = np.array(Image.open(sys.argv[2]).convert('RGB')).astype(int)
PURE = [('s', (208,191,191)), ('U', (255,15,19)), ('L', (156,221,86)), ('T', (242,219,102)), ('G', (255,39,221)), ('H', (239,219,219))]
def cl(y, x):
    for c, v in PURE:
        if abs(p[y, x] - np.array(v)).max() <= 2: return c
    return '=' if abs(p[y, x] - l[y, x]).max() <= 2 else '?'
L = 0.2126 * l[..., 0] + 0.7152 * l[..., 1] + 0.0722 * l[..., 2]
x0, y0, x1, y1 = map(int, sys.argv[3].split(',')); st = int(sys.argv[4]) if len(sys.argv) > 4 else 1
print('box', x0, y0, x1, y1, 'every', st, 'row(s)')
for y in range(y0, y1 + 1, st):
    print(y, ''.join(cl(y, x) for x in range(x0, x1 + 1)), ' ', ''.join('%x' % min(15, int(L[y, x] // 8)) for x in range(x0, x1 + 1)))
