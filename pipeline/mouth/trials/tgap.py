#!/usr/bin/env python3
"""tgap.py <stills dir> <tier> <view> <face> [--man sal]: B2215 (2), "at the widest speech it meets the lip with no teeth between": on one plain still with its part
mask (builtmouth.py's palette), a column of the picture at a time over the tongue's px (only px near the tongue's middle, columns under 6 px tall left out, as in
trow3.py): the first skin px under the tongue's bottom (looked for within 40 px), whether a px of the lower row (mask 150, 218, 84) stands between the two, the
tongue's bottom 5 px (the edge px left out) and the lip's first 5 px under its first. One line: columns, columns with lower teeth between, px between (mean), the
tongue's bottom lum, the lip's lum and how far apart. The row: lower teeth between in half the columns or more."""
import sys, numpy as np
from PIL import Image
a = sys.argv[1:]; man = 'sal'
if '--man' in a: i = a.index('--man'); man = a[i + 1]; del a[i:i + 2]
d, t, v, f = a[:4]
p = np.array(Image.open(f'{d}/{man}_{t}_{v}_{f}plain.png').convert('RGB')).astype(float); m = np.array(Image.open(f'{d}/{man}_{t}_{v}_{f}mask.png').convert('RGB')).astype(float)
lum = p @ np.array([0.299, 0.587, 0.114]); near = lambda c: np.linalg.norm(m - np.array(c, float), axis=2) < 14
tg, skin, low = near([243, 220, 98]), near([208, 191, 191]), near([150, 218, 84])
name = f'{d.split("/")[-1]} {t} {v} {f}'
if not tg.sum(): print(name + ': tongue 0 px: no reading'); sys.exit()
ys, xs = np.nonzero(tg); k = (abs(xs - np.median(xs)) <= 200) & (abs(ys - np.median(ys)) <= 60); s = np.zeros_like(tg); s[ys[k], xs[k]] = True
bt, lp, gap, teeth, cols = [], [], [], 0, 0
for x in np.unique(xs[k]):
    col = np.nonzero(s[:, x])[0]
    if len(col) < 6: continue
    cols += 1; y1 = col.max(); bt += list(lum[max(col.min(), y1 - 6):y1 - 1, x])
    below = np.arange(y1 + 1, min(y1 + 40, lum.shape[0])); sk = below[skin[below, x]]
    if not len(sk): continue
    gap.append(sk[0] - y1 - 1); teeth += int(low[y1 + 1:sk[0], x].sum() > 0); lp += list(lum[sk[0] + 1:sk[0] + 6, x])
print(f'{name}: {cols} columns, lower teeth between the tongue and the lip in {teeth} ({"MET" if teeth * 2 >= cols else "NOT MET"} by half or more); px between {np.mean(gap):.1f}; '
      f'tongue bottom lum {np.mean(bt):.1f}, lip first 5 px lum {np.mean(lp):.1f}, apart {np.mean(lp) - np.mean(bt):+.1f}')
