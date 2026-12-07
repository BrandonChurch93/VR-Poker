#!/usr/bin/env python3
"""ttongue.py <stills dir> <tier> <view> <face> [--man sal]: the row of B2396 (3), (4): the tongue's top against the hollow behind it, read on one plain still
with its part mask (builtmouth.py's palette; lum = 0.299 r + 0.587 g + 0.114 b; the tongue's px near its middle and the columns as in trow3.py):
  TOP      the tongue's top third (its topmost px left out) less the hollow's px of the same column 3 to 30 px above the tongue's top: bar 15 lum or less;
  LIGHTEST the 99th centile of the tongue's inner px (those with no px of another part within 2 px: the px along the lower teeth are part tooth by the game's
           smoothing and read 150 and more on a tongue of 44), the greatest inner px beside it: bar under 45;
  EDGE     a column at a time, the lum 3 px under the tongue's top less the lum 3 px over it (a step over 6 px), where the px over it is the hollow's:
           bar: no column at 20 or more. The greatest step, the median and the columns at 20 or more are printed.
One line, MET or NOT MET by each."""
import sys, numpy as np
from PIL import Image
a = sys.argv[1:]; man = 'sal'
if '--man' in a: i = a.index('--man'); man = a[i + 1]; del a[i:i + 2]
d, t, v, f = a[:4]
p = np.array(Image.open(f'{d}/{man}_{t}_{v}_{f}plain.png').convert('RGB')).astype(float); m = np.array(Image.open(f'{d}/{man}_{t}_{v}_{f}mask.png').convert('RGB')).astype(float)
lum = p @ np.array([0.299, 0.587, 0.114]); near = lambda c: np.linalg.norm(m - np.array(c, float), axis=2) < 14
tg, hol = near([242, 219, 102]), near([239, 219, 219]); nm = d.rstrip('/').split('/')[-1]
if not tg.sum(): print(f'TONGUETOP {nm} {t} {v} {f}: tongue 0 px: no reading'); sys.exit()
ys, xs = np.nonzero(tg); k = (abs(xs - np.median(xs)) <= 200) & (abs(ys - np.median(ys)) <= 60); s = np.zeros_like(tg); s[ys[k], xs[k]] = True
top, dark, steps, cols = [], [], [], 0
for x in np.unique(xs[k]):
    col = np.nonzero(s[:, x])[0]
    if len(col) < 6: continue
    cols += 1; y0 = col.min(); third = col[1:1 + max(1, len(col) // 3)]; top += lum[third, x].tolist()
    yy = np.arange(max(0, y0 - 30), y0 - 2); dark += lum[yy[hol[yy, x]], x].tolist()
    if y0 >= 3 and hol[y0 - 3, x] and s[y0 + 3, x]: steps.append(lum[y0 + 3, x] - lum[y0 - 3, x])
inner = tg.copy()
for _ in range(2):
    q = inner.copy(); q[1:] &= inner[:-1]; q[:-1] &= inner[1:]; q[:, 1:] &= inner[:, :-1]; q[:, :-1] &= inner[:, 1:]; inner = q
inner &= s; Li = lum[inner] if inner.any() else lum[s]
T = np.mean(top); D = np.mean(dark) if dark else np.nan; L = lum[s]; p99 = np.percentile(Li, 99); st = np.array(steps) if steps else np.array([np.nan])
say = lambda ok: 'MET' if ok else 'NOT MET'
print(f'TONGUETOP {nm} {t} {v} {f}: tongue {int(s.sum())} px in {cols} columns, lum mean {L.mean():.1f}, p50 {np.median(L):.1f}; TOP third {T:.1f} less the hollow behind {D:.1f} = {T - D:+.1f} (bar 15 or less: {say(T - D <= 15) if dark else "NO READING"}); '
      f'LIGHTEST inner {int(inner.sum())} px p99 {p99:.1f}, greatest {Li.max():.1f}, mean {Li.mean():.1f} (bar under 45: {say(p99 < 45)}); EDGE over {len(steps)} columns: greatest step {np.nanmax(st):+.1f}, median {np.nanmedian(st):+.1f}, columns at 20 or more {int((st >= 20).sum())} (bar 0: {say(len(steps) > 0 and (st >= 20).sum() == 0) if steps else "NO READING"})')
