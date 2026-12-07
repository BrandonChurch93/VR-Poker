#!/usr/bin/env python3
"""probepx.py <probe still> [<probe still of another draw> ...] [--box x0,y0,x1,y1]: the green px (green.py's mask: g >= 70, g >= r + 35, g >= b + 35) of each still inside the box, in patches
(8-neighbours), and, with more than one still, for each px of the first still in how many of the stills it stands green (B1992 (1): a lone px counts when it stands in
two draws of three)."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
a = sys.argv[1:]; box = None
if '--box' in a: i = a.index('--box'); box = [int(v) for v in a[i + 1].split(',')]; a = a[:i] + a[i + 2:]
G = []
for p in a:
    im = np.array(Image.open(p).convert('RGB')).astype(int); g = (im[..., 1] >= 70) & (im[..., 1] >= im[..., 0] + 35) & (im[..., 1] >= im[..., 2] + 35)
    if box: m = np.zeros(g.shape, bool); m[box[1]:box[3] + 1, box[0]:box[2] + 1] = True; g &= m
    G.append(g); lab, n = ndimage.label(g, np.ones((3, 3)))
    pat = []
    for k in range(1, n + 1):
        ys, xs = np.nonzero(lab == k); pat.append(f"{len(xs)} px x {xs.min()}..{xs.max()} y {ys.min()}..{ys.max()}")
    print('/'.join(p.split('/')[-2:]), 'green', int(g.sum()), 'patches:', '; '.join(pat))
if len(G) > 1:
    u = G[0]; 
    for g in G[1:]: u = u | g
    ys, xs = np.nonzero(u); c = sum(g.astype(int) for g in G)
    print('px green in any draw:', int(u.sum()), '; in all draws:', int((c == len(G)).sum()), '; in two or more:', int((c >= 2).sum()), '; in one only:', int((c == 1).sum()))
    one = [(int(x), int(y)) for x, y in zip(xs, ys) if c[y, x] == 1]
    if one: print(' in one draw only:', one[:40])
