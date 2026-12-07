#!/usr/bin/env python3
"""ttop.py <stills dir> <tier> <view> <face> [--man sal]: B2215 (2), "a level straight top (within 3 px over 100 px or more close up) with a slanted corner each
side; no groove": the tongue's top edge on one still's part mask (builtmouth.py's palette, only px near the tongue's middle): a column at a time the first tongue px
from above; the longest run of columns whose top stays within 3 px; the dip of the middle fifth under the mean of the two fifths beside it (a groove reads as a
positive dip); the top's whole rise and fall. The row (seen failing on P9): no run of 100 columns or more within 3 px."""
import sys, numpy as np
from PIL import Image
a = sys.argv[1:]; man = 'sal'
if '--man' in a: i = a.index('--man'); man = a[i + 1]; del a[i:i + 2]
d, t, v, f = a[:4]
m = np.array(Image.open(f'{d}/{man}_{t}_{v}_{f}mask.png').convert('RGB')).astype(float)
tg = np.linalg.norm(m - np.array([243, 220, 98], float), axis=2) < 14; name = f'{d.split("/")[-1]} {t} {v} {f}'
if not tg.sum(): print(name + ': tongue 0 px: no reading'); sys.exit()
ys, xs = np.nonzero(tg); k = (abs(xs - np.median(xs)) <= 200) & (abs(ys - np.median(ys)) <= 60)
cols = np.unique(xs[k]); top = np.array([ys[k][xs[k] == x].min() for x in cols], float)
best = 0; i = 0
for j in range(len(top)):
    while top[i:j + 1].max() - top[i:j + 1].min() > 3 or cols[j] - cols[i] != j - i: i += 1
    best = max(best, j - i + 1)
n = len(top); q = n // 5; mid = top[2 * q:3 * q].mean() if q else float('nan'); side = (top[q:2 * q].mean() + top[3 * q:4 * q].mean()) / 2 if q else float('nan')
print(f'{name}: tongue top over {n} columns (x {cols.min()}..{cols.max()}); longest run within 3 px: {best} columns ({"NOT MET" if best >= 100 else "MET"}: the row wants under 100); '
      f'middle fifth stands {mid - side:+.1f} px under the fifths beside it; top y {top.min():.0f}..{top.max():.0f}')
