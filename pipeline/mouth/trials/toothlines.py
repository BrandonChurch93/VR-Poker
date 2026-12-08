#!/usr/bin/env python3
"""toothlines.py [--share s] [--win w] [--sweep] <name=picture[@x0,y0,x1,y1][:copy]> ...   (B3824 (4))
One rule for a painted picture and a drawn cell alike: the count of upper teeth as the dark lines between them along the lit upper row.
The upper row is salfinds.py's own mask (up3count.py's colours: the copy's for a name ending :copy, the cells' saturation with Lum over 90 for :copy2, the cells' otherwise). The strip is the row's columns
from its first to its last and, in height, the rows of the picture between the row's median top and its median bottom px. Each column's Lum is the mean
Lum of ALL px of the strip in that column (so the dark between two teeth and a notch in the row's lower edge both pull it down). The row's own Lum beside
a column is the greatest column Lum within `win` of the row's width either side. A dark line is a run of columns whose Lum is under `share` of that. The
count of teeth is the dark lines that have lit columns on both sides, and 1. Printed: the count, the lines' places and widths. --sweep prints the count for
shares 0.70 to 0.98 and windows 0.06 to 0.20, to see whether one setting gives the readers' counts on every picture named. No draw; reads pictures only
(the copy is a /tmp copy; a path under references/approved is refused)."""
import sys, os, numpy as np
from PIL import Image
sys.argv = [a for a in sys.argv]
for a in sys.argv[1:]:
    if '/references/approved/' in os.path.realpath(a.split('=')[-1].split('@')[0].split(':')[0]) + '/': sys.exit('STOPPED: a path under references/approved (B3428 (3))')
import importlib.util
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'salfinds.py')).read().split('\ndef gap(')[0]; src = src[src.index('def masks('):]
from scipy import ndimage as ndi
exec(src)
share, win, sweep, items = 0.90, 0.10, False, []
it = iter(sys.argv[1:])
for a in it:
    if a == '--share': share = float(next(it))
    elif a == '--win': win = float(next(it))
    elif a == '--sweep': sweep = True
    else: items.append(a)
def strip(spec):
    name, rest = spec.split('=', 1); copy2 = rest.endswith(':copy2'); rest = rest[:-6] if copy2 else rest; copy = rest.endswith(':copy'); rest = rest[:-5] if copy else rest; path, _, box = rest.partition('@'); im = Image.open(path).convert('RGB')
    if box: im = im.crop(tuple(int(v) for v in box.split(',')))
    a, lum, o, up, lo = masks(im, *((0.30, 110, 60) if copy else (0.40, 90, 60) if copy2 else (0.40, 60, 45, 22.0)))
    xs = np.nonzero(up.any(0))[0]; x0, x1 = int(xs[0]), int(xs[-1]); tops = [np.nonzero(up[:, x])[0].min() for x in xs]; bots = [np.nonzero(up[:, x])[0].max() for x in xs]
    t, b = int(np.median(tops)), int(np.median(bots)); L = lum[t:b + 1, x0:x1 + 1].mean(0); return name, x0, x1, t, b, L
def count(L, share, win):
    n = len(L); k = max(1, int(round(win * n))); ref = np.array([L[max(0, i - k):min(n, i + k + 1)].max() for i in range(n)]); d = L < share * ref; runs = []; i = 0
    while i < n:
        if d[i]:
            j = i
            while j + 1 < n and d[j + 1]: j += 1
            runs.append((i, j)); i = j + 1
        else: i += 1
    inner = [r for r in runs if r[0] > 0 and r[1] < n - 1]; return len(inner) + 1, inner
S = [strip(s) for s in items]
for name, x0, x1, t, b, L in S:
    c, runs = count(L, share, win)
    print(f"{name}: the strip x {x0} to {x1} ({x1 - x0 + 1} px), y {t} to {b}; column Lum {L.min():.0f} to {L.max():.0f}; share {share}, window {win}: {c} teeth; dark lines at " + ', '.join(f"x {x0 + i}" + (f" to {x0 + j}" if j > i else '') for i, j in runs))
if sweep:
    print('share \\ window | ' + ' | '.join(f'{w:.2f}' for w in (0.06, 0.08, 0.10, 0.12, 0.15, 0.20)) + '   (each cell: the counts in the order named)')
    for s in [0.70, 0.75, 0.80, 0.84, 0.86, 0.88, 0.90, 0.92, 0.94, 0.95, 0.96, 0.97, 0.98]:
        print(f'{s:.2f} | ' + ' | '.join(' '.join(str(count(L, s, w)[0]) for *_, L in S) for w in (0.06, 0.08, 0.10, 0.12, 0.15, 0.20)))
