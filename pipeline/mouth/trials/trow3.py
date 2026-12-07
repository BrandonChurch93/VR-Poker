#!/usr/bin/env python3
"""trow3.py <stills dir> <tier> <view> <face> [--man sal]: the rows of B2215 (3) on one plain still with its part mask (builtmouth.py's palette):
  - the tongue's top third against the dark behind it: floor 20 lum or more over;
  - the tongue's mean against the lip beneath it: floor 25 lum or more under.
How each is read (lum = 0.299 r + 0.587 g + 0.114 b on the plain still, the readers' weights), a column of the picture at a time over the tongue's px (mask colour
242, 219, 102; only px near the tongue's middle, as in tlum.py; columns under 6 px tall are left out):
  top third   = the upper third of the column's tongue px, its topmost px left out (the edge px is mixed with what stands behind it);
  dark behind = the hollow's px (mask 239, 219, 219) of the same column from 3 to 30 px above the tongue's top;
  lip beneath = the skin's px (mask 208, 191, 191) of the same column, 12 px from the 3rd skin px under the tongue's bottom (looked for within 80 px).
One line: the px and mean lum of each, the two differences, and MET or NOT MET by each floor."""
import sys, numpy as np
from PIL import Image
a = sys.argv[1:]; man = 'sal'
if '--man' in a: i = a.index('--man'); man = a[i + 1]; del a[i:i + 2]
d, t, v, f = a[:4]
p = np.array(Image.open(f'{d}/{man}_{t}_{v}_{f}plain.png').convert('RGB')).astype(float); m = np.array(Image.open(f'{d}/{man}_{t}_{v}_{f}mask.png').convert('RGB')).astype(float)
lum = p @ np.array([0.299, 0.587, 0.114]); near = lambda c: np.linalg.norm(m - np.array(c, float), axis=2) < 14
tg, hol, skin = near([242, 219, 102]), near([239, 219, 219]), near([208, 191, 191])
if not tg.sum(): print(f'{d.split("/")[-1]} {t} {v} {f}: tongue 0 px: no reading'); sys.exit()
ys, xs = np.nonzero(tg); k = (abs(xs - np.median(xs)) <= 200) & (abs(ys - np.median(ys)) <= 60); s = np.zeros_like(tg); s[ys[k], xs[k]] = True
top, dark, lip, cols = [], [], [], 0
for x in np.unique(xs[k]):
    col = np.nonzero(s[:, x])[0]
    if len(col) < 6: continue
    cols += 1; y0, y1 = col.min(), col.max()
    third = col[1:1 + max(1, len(col) // 3)]; top += lum[third, x].tolist()
    yy = np.arange(max(0, y0 - 30), y0 - 2); dark += lum[yy[hol[yy, x]], x].tolist()
    sk = np.nonzero(skin[y1 + 1:y1 + 81, x])[0]
    if len(sk) > 2: yy = y1 + 1 + sk[2:14]; lip += lum[yy, x].tolist()
mean = lum[s].mean(); T = np.mean(top) if top else np.nan; D = np.mean(dark) if dark else np.nan; L = np.mean(lip) if lip else np.nan
say = lambda ok: 'MET' if ok else 'NOT MET'
print(f'{d.split("/")[-1]} {t} {v} {f}: tongue {int(s.sum())} px in {cols} columns, mean lum {mean:.1f}, rgb {p[s].mean(0).round(0).astype(int).tolist()}; top third {len(top)} px lum {T:.1f}; dark behind {len(dark)} px lum {D:.1f}; '
      f'lip beneath {len(lip)} px lum {L:.1f}; top third over the dark {T - D:+.1f} (floor +20: {say(T - D >= 20) if dark else "NO READING"}); mean under the lip {L - mean:+.1f} (floor +25: {say(L - mean >= 25) if lip else "NO READING"})')
