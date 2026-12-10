# SCRATCH t2_linepx.py: the px that differ between two stills inside one box, each with its place in the box and both colours.
# usage: python3 -B t2_linepx.py base.png part.png x0 y0 x1 y1 ; reads only; its print tells a sheet's lot and is pushed nowhere.
import sys
from PIL import Image
a = Image.open(sys.argv[1]).convert('RGB'); b = Image.open(sys.argv[2]).convert('RGB')
x0, y0, x1, y1 = map(int, sys.argv[3:7])
lum = lambda c: 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
n = 0
for y in range(y0, y1):
    for x in range(x0, x1):
        p, q = a.getpixel((x, y)), b.getpixel((x, y))
        if p != q:
            n += 1
            print('x %3d y %3d  first %s Lum %5.1f R-G %3d | second %s Lum %5.1f R-G %3d' % (x - x0, y - y0, p, lum(p), p[0] - p[1], q, lum(q), q[0] - q[1]))
print('px that differ:', n)
