#!/usr/bin/env python3
"""SCRATCH page_forecast.py: arithmetic, no build, no bar. The page's ends' light (row 3) forecast for a refit of the ends' shade on the trial head p5h.
The upper row's px on the close still at 26.3 (kinds by posed points of the pair's rough head, whose points stand where p5h's stand: only normals differ);
a column's mm by a line from the row's first and last column to the piece's own ends; a px's Lum under a new curve = Lum x (g_new / g_old) ^ (1 / 2.2)
(the points' colours are linear and the page writes sRGB; checked below against the page's own numbers for two built curves, w2 and w3)."""
import sys, json, numpy as np
from PIL import Image
K = np.load('/tmp/s90/w4_rough_laugh.pose.json.kinds.npz'); box = K['box']; up = K['major'][:-1, :-1] == 30
P = np.load('/tmp/pit/mouthP/built/piece.rough.npz'); xm = P['v'][P['part'] == 1][:, 0].astype(float)
def lum(p):
    a = np.asarray(Image.open(p).convert('RGB')).astype(float)[box[1]:box[3], box[0]:box[2]]
    return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
cols = np.where(up.any(0))[0]; x0, x1 = cols[0], cols[-1]
mm_of = lambda x: xm.min() + (xm.max() - xm.min()) * (x - x0) / (x1 - x0)
def g(curve, mm):
    side = 'left' if mm < 0 else 'right'; st = curve.get(side)
    if not st: return 1.0
    return float(np.interp(abs(mm), [q[0] for q in st], [q[1] for q in st]))
def bands(L, f=None):
    n = len(cols); n6 = round(n / 6); third = n // 3
    def mean(pick):
        s = 0.0; k = 0
        for x in cols[pick]:
            v = L[up[:, x], x] * (f(x) if f else 1.0); s += v.sum(); k += len(v)
        return s / k
    i = np.arange(n); return mean(i < n6), mean(i >= n - n6), mean((i >= third) & (i < n - third)), mean(i >= 0), n, n6
W4 = {"left": [[16, 1.0], [19, 0.85], [27, 0.6]], "right": [[14, 1.0], [18, 0.7], [24, 0.7], [26.5, 0.3]]}
W2 = {"left": W4["left"], "right": [[14, 1.0], [18, 0.74], [24, 0.74], [26.5, 0.3]]}
W3 = {"left": W4["left"], "right": [[14, 1.0], [18, 0.78], [24, 0.78], [25.5, 0.15]]}
fac = lambda new, old: (lambda x: (g(new, mm_of(x)) / g(old, mm_of(x))) ** (1 / 2.2))
Lw = lum('/tmp/s90/w4_rough_laugh.png'); Lp = lum('/tmp/s89/st/p5h_rough_laugh_seat26.3.png')
print(f'upper row on the still: columns {x0 + box[0]} to {x1 + box[0]} ({len(cols)}), px {int(up.sum())}; piece x {xm.min():.1f} to {xm.max():.1f} mm; {(xm.max()-xm.min())/(x1-x0):.3f} mm a column')
for name, L, page in (('pair w4 (share 0.25)', Lw, (163.4, 145.2, 203.9, 186.9)), ('p5h (share 0.5)', Lp, (198.6, 189.7, 214.6, 208.3))):
    l, r, m, w, n, n6 = bands(L); print(f'{name}: my read of the still: left {l:.1f}, right {r:.1f}, middle {m:.1f}: {l/m:.3f} and {r/m:.3f}; row {w:.1f}; band {n6} of {n} columns. The page\'s own: {page[0]}, {page[1]}, {page[2]}: {page[0]/page[2]:.3f} and {page[1]/page[2]:.3f}; row {page[3]}')
for name, cv, page in (('w2', W2, 147.6), ('w3', W3, 142.6)):
    l, r, m, w, n, n6 = bands(Lw, fac(cv, W4)); b = bands(Lw)
    print(f'check of the rule on built curves, pair w4 -> {name}: forecast right band x {r / b[1]:.4f}; the page\'s own {page} / 145.2 = x {page / 145.2:.4f}')
print('forecasts on p5h (share 0.5), right band over the middle third (bar 0.72), left (bar 0.84), row over 208.3 (bar 186.9 / 208.3 = 0.897):')
b = bands(Lp)
for f in sys.argv[1:]:
    cv = json.load(open(f)); l, r, m, w, n, n6 = bands(Lp, fac(cv, W4))
    print(f'  {f}: right {0.884 * (r / m) / (b[1] / b[2]):.3f} (x {r / b[1]:.3f}), left {0.925 * (l / m) / (b[0] / b[2]):.3f}, row x {w / b[3]:.3f} -> {208.3 * w / b[3]:.1f}; middle x {m / b[2]:.3f}')
