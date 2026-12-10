#!/usr/bin/env python3
"""cols.py <name=png:x0,y0,x1,y1> ...: B5731 (1), a read with no build. On a cut of a picture, the px classes down chosen columns of the mouth.
Classes: T tooth colour (teethlip.py's rule: hue 17 to 45 deg, sat under 0.47, Lum601 90 or over); D dark (Lum709 under 50);
r red and lit (not T, not D, G under 0.75 R); o other. The opening = the largest tooth piece (teethlip.py's upper teeth) and the dark 8-joined to it,
W = its width, mid = its middle column. Prints, for the columns mid + k * W (k given by COLS), the runs of classes from y0 to y1 as class:first-last."""
import sys, math, os, numpy as np
from PIL import Image
from scipy import ndimage as ndi
KS = [float(v) for v in os.environ.get('COLS', '-0.12,0,0.12').split(',')]
for k in sys.argv[1:]:
    name, rest = k.split('='); f, bx = rest.split(':'); X0, Y0, X1, Y1 = map(int, bx.split(','))
    a = np.asarray(Image.open(f).convert('RGB')).astype(float)[Y0:Y1, X0:X1]; R, G, B = a[..., 0], a[..., 1], a[..., 2]; H, Wd = R.shape
    lum = 0.299 * R + 0.587 * G + 0.114 * B; l7 = 0.2126 * R + 0.7152 * G + 0.0722 * B; mx = a.max(2); mn = a.min(2); sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1), 0)
    d = np.maximum(mx - mn, 1e-9); hue = np.where(mx == R, ((G - B) / d) % 6, np.where(mx == G, (B - R) / d + 2, (R - G) / d + 4)) * 60
    teeth = (hue >= 17) & (hue <= 45) & (sat < 0.47) & (lum >= 90); l, n = ndi.label(teeth); objs = ndi.find_objects(l); size = [int((l[sl] == i).sum()) for i, sl in enumerate(objs, 1)]
    up = max((i for i, sl in enumerate(objs, 1) if sl[0].start > 0 and sl[1].start > 0 and sl[0].stop < H and sl[1].stop < Wd and sl[0].stop - sl[0].start < 0.3 * H), key=lambda i: size[i - 1])
    U = l == up; ys, xs = np.nonzero(U)
    dl, dn = ndi.label((lum < 50) | U, structure=np.ones((3, 3))); op = dl == dl[ys[0], xs[0]]; oys, oxs = np.nonzero(op); W = int(oxs.max() - oxs.min() + 1); mid = int((oxs.min() + oxs.max()) >> 1)
    cls = np.full(R.shape, 'o'); cls[G < 0.75 * R] = 'r'; cls[l7 < 50] = 'D'; cls[teeth] = 'T'
    print(f"{name}: cut {Wd} x {H}; upper teeth piece x {xs.min()}-{xs.max()} y {ys.min()}-{ys.max()}, {int(U.sum())} px; opening x {oxs.min()}-{oxs.max()} y {oys.min()}-{oys.max()}, W {W}, mid {mid}")
    for kk in KS:
        for dc in (-1, 0, 1):
            c = int(math.floor(mid + kk * W + 0.5)) + dc; col = cls[:, c]; runs = []; s = 0
            for y in range(1, H + 1):
                if y == H or col[y] != col[s]:
                    runs.append(f"{col[s]}{'u' if U[s:y, c].any() and col[s]=='T' else ''}:{s}-{y - 1}"); s = y
            print(f"  k {kk:+.2f} x {c}: " + ' '.join(runs))
