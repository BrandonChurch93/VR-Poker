#!/usr/bin/env python3
"""rootrow.py <stills dir> <tier> <view> <face>: two rows of B2296 (4), read on the part mask (builtmouth.py's palette) and the plain still.
GUM: in each picture column where a tooth shows, what stands at the root end of the tooth's run (over an upper tooth, under a lower one):
gum, the hollow's dark, or neither (the lip or skin, which the mask leaves unpainted; told apart as lit or dark by the plain still's lum two px on). Columns "out of the dark" are the readers' fault.
HOLLOW: the lum of the hollow's px on the plain still: mean, p10, p50, p90, the spread p90 less p10, and the medians of three bands of the
hollow's own height (upper, middle, lower third of its rows) and of its middle third of columns against its outer thirds."""
import sys, numpy as np
from PIL import Image
d, t, v, f = sys.argv[1:5]
m = np.array(Image.open(f'{d}/sal_{t}_{v}_{f}mask.png').convert('RGB')).astype(int); p = np.array(Image.open(f'{d}/sal_{t}_{v}_{f}plain.png').convert('RGB')).astype(float)
lum = p @ np.array([0.299, 0.587, 0.114])   # plum.py's lum
pal = {'upper': (250, 10, 18), 'lower': (150, 218, 84), 'tongue': (243, 220, 98), 'gum': (255, 39, 221), 'hollow': (239, 219, 219)}
K = {k: np.linalg.norm(m - np.array(c, float), axis=2) < 14 for k, c in pal.items()}
anyp = K['upper'] | K['lower'] | K['tongue'] | K['gum']; ays, axs = np.nonzero(anyp); cx, cy = np.median(axs), np.median(ays); Y, X = np.mgrid[:lum.shape[0], :lum.shape[1]]
box = (abs(X - cx) <= 220) & (abs(Y - cy) <= 90)   # plum.py's box: px of the mask's colours far from the mouth are left out
K = {k: v & box for k, v in K.items()}
out = []
for row, step in (('upper', -1), ('lower', +1)):
    k = K[row]; cols = np.nonzero(k.any(0))[0]; c = {'gum': 0, 'the dark': 0, 'lip or skin, lit': 0, 'lip or skin, dark (lum under 40 two px on)': 0, 'tongue': 0, 'other row': 0}
    for x in cols:
        ys = np.nonzero(k[:, x])[0]; y = (ys.min() if step < 0 else ys.max()) + step
        if not (0 <= y < m.shape[0]): continue
        if K['gum'][y, x]: c['gum'] += 1
        elif K['hollow'][y, x]: c['the dark'] += 1
        elif K['tongue'][y, x]: c['tongue'] += 1
        elif K['upper'][y, x] or K['lower'][y, x]: c['other row'] += 1
        else:
            y2 = min(max(y + step, 0), m.shape[0] - 1); c['lip or skin, dark (lum under 40 two px on)' if lum[y2, x] < 40 else 'lip or skin, lit'] += 1
    out.append('%s row: %d columns; at the root end stands %s' % (row, len(cols), ', '.join('%s in %d' % kv for kv in c.items() if kv[1]) or 'nothing'))
print('GUMROW %s %s %s:' % (t, v, f), '; '.join(out), '; gum px in the still %d' % K['gum'].sum())
h = K['hollow']; ys, xs = np.nonzero(h)
if len(ys):
    L = lum[h]; q = np.percentile(L, [10, 50, 90]); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    def band(sel): return '%.1f' % np.median(L[sel]) if sel.any() else 'none'
    ty = (ys - y0) * 3 // (y1 - y0); tx = (xs - x0) * 3 // (x1 - x0)
    print('HOLLOWROW %s %s %s: %d px; lum mean %.1f, p10 %.1f, p50 %.1f, p90 %.1f, spread p90 less p10 %.1f; thirds by height (top, middle, bottom) %s, %s, %s; middle third of columns %s against the outer thirds %s'
          % (t, v, f, len(L), L.mean(), q[0], q[1], q[2], q[2] - q[0], band(ty == 0), band(ty == 1), band(ty == 2), band(tx == 1), band(tx != 1)))
