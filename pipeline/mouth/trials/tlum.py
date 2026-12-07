#!/usr/bin/env python3
"""tlum.py <stills dir> <tier> <view> <face>: the tongue's px by the part mask (builtmouth.py's palette) in the plain still of the same view: how many, their
mean colour, and their lum (0.299 r + 0.587 g + 0.114 b, the readers' weights): mean, 90th percentile, lightest, and the px over lum 40 (B2139 (2))."""
import sys, numpy as np
from PIL import Image
d, t, v, f = sys.argv[1:5]
p = np.array(Image.open(f'{d}/sal_{t}_{v}_{f}plain.png').convert('RGB')).astype(float); m = np.array(Image.open(f'{d}/sal_{t}_{v}_{f}mask.png').convert('RGB')).astype(float)
s = np.linalg.norm(m - np.array([243, 220, 98.0]), axis=2) < 14; lum = p @ np.array([0.299, 0.587, 0.114])
if not s.sum(): print(t, v, f, 'tongue 0 px'); sys.exit()
# the mask's tongue colour stands on a few px of the cigar's band too (2 px at x 1,000 to 1,046, lum 207, Sal's front): only the px at most 200 px in x and 60 px in y
# from the middle (the median) of the tongue's px are read; the px left out are counted and said
ys0, xs0 = np.nonzero(s); near = (abs(xs0 - np.median(xs0)) <= 200) & (abs(ys0 - np.median(ys0)) <= 60); out = int((~near).sum())
s = np.zeros_like(s); s[ys0[near], xs0[near]] = True
ys, xs = np.nonzero(s)
# px 2 or more px inside the tongue's edge (all 25 px of the 5 by 5 box round it are tongue): the edge px are mixed with the teeth and the lip by the drawing
ins = s.copy()
for dy in range(-2, 3):
    for dx in range(-2, 3): ins &= np.roll(np.roll(s, dy, 0), dx, 1)
inside = f"; 2 px inside the edge: {int(ins.sum())} px, lum mean {lum[ins].mean():.1f}, lightest {lum[ins].max():.1f}, over 40: {int((lum[ins] > 40).sum())}" if ins.sum() else "; 2 px inside the edge: 0 px"
print(f"{t} {v} {f} (left out {out} px far from the tongue): tongue {int(s.sum())} px (x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}); mean rgb {p[s].mean(0).round(0).astype(int).tolist()}; lum mean {lum[s].mean():.1f}, p90 {np.percentile(lum[s], 90):.1f}, lightest {lum[s].max():.1f}; px over lum 40: {int((lum[s] > 40).sum())}" + inside)
