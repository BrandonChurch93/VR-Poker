#!/usr/bin/env python3
"""striprofile.py <parts picture> <name> [--r 0.513] [--pic out.png]: B4603 (A), a print only. From the parts picture (upper row 255, 15, 19; lower row
156, 221, 86; each within 40, rowratio.py's colours) the lower strip column by column: in 10 equal runs of its width, left to right: the columns, the
median top y, the median bottom y, the median height in px (y grows downward: a smaller top y stands higher in the picture). Then the same strip cut
to a window of --r times the upper row's width (R's width over its upper row by rq3: 0.513), centred on the strip's own middle: its px, its height by
the box and by the median column, each over the upper row's; and what lies outside the window on each side: columns, px, tallest column, how far its
highest top stands over the window's median top. Nothing is changed by this; it says what the strip would read if its two ends were not seen."""
import sys, numpy as np
from PIL import Image
def opt(n, d): return type(d)(sys.argv[sys.argv.index(n) + 1]) if n in sys.argv else d
m = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(float); name = sys.argv[2]; r = opt('--r', 0.513)
up = np.abs(m - np.array([255., 15., 19.])).max(axis=2) < 40; lo = np.abs(m - np.array([156., 221., 86.])).max(axis=2) < 40
cu, cl = up.sum(axis=0), lo.sum(axis=0); xu = np.nonzero(cu)[0]; xl = np.nonzero(cl)[0]; WU = xu.max() - xu.min() + 1; WL = xl.max() - xl.min() + 1
yu = np.nonzero(up.any(axis=1))[0]; HUbox = yu.max() - yu.min() + 1; HUmed = float(np.median(cu[cu > 0]))
top = np.array([np.nonzero(lo[:, x])[0].min() if cl[x] else -1 for x in range(lo.shape[1])]); bot = np.array([np.nonzero(lo[:, x])[0].max() if cl[x] else -1 for x in range(lo.shape[1])])
def read(xa, xb):
    s = lo[:, xa:xb + 1]; c = s.sum(axis=0); ys = np.nonzero(s.any(axis=1))[0]
    return int(s.sum()), (ys.max() - ys.min() + 1 if len(ys) else 0), (float(np.median(c[c > 0])) if (c > 0).any() else 0.0), int((c > 0).sum())
px, hb, hm, nc = read(xl.min(), xl.max())
print(f"{name}: upper row x {xu.min()} to {xu.max()} ({WU}), box {HUbox} px tall, median column {HUmed:.1f}; lower strip x {xl.min()} to {xl.max()} ({WL}), {px} px, box {hb}, median column {hm:.1f}")
print(f"   as it stands: width {WL / WU:.3f}, height by the box {hb / HUbox:.3f}, by the median column {hm / HUmed:.3f}, px {px / up.sum():.3f} of the upper row's (R by rq3: 0.513, 0.423, 0.261)")
print("   ten runs left to right: columns | median top y | median bottom y | median height px")
e = np.linspace(xl.min(), xl.max() + 1, 11).astype(int)
for i in range(10):
    xs = np.arange(e[i], e[i + 1]); xs = xs[cl[xs] > 0]
    print(f"   {i + 1:2d}: x {e[i]} to {e[i + 1] - 1} | {np.median(top[xs]):.0f} | {np.median(bot[xs]):.0f} | {np.median(cl[xs]):.1f}")
mid = (xl.min() + xl.max()) / 2; hwin = r * WU / 2; xa, xb = int(round(mid - hwin)), int(round(mid + hwin)); px2, hb2, hm2, nc2 = read(xa, xb); mt = float(np.median(top[xa:xb + 1][cl[xa:xb + 1] > 0]))
print(f"   cut to {r:g} of the upper row's width, x {xa} to {xb} ({xb - xa + 1}): {px2} px; height by the box {hb2} px = {hb2 / HUbox:.3f}, by the median column {hm2:.1f} = {hm2 / HUmed:.3f}; px {px2 / up.sum():.3f}; the window's median top y {mt:.0f}")
for nm, a, b in (('left of the window', xl.min(), xa - 1), ('right of the window', xb + 1, xl.max())):
    p, h, hmm, n = read(a, b); t = top[a:b + 1]; t = t[t >= 0]
    print(f"   {nm}: x {a} to {b} ({b - a + 1} columns), {p} px, tallest column {int(cl[a:b + 1].max())}, its highest top y {t.min()} ({mt - t.min():+.0f} px over the window's median top), its lowest bottom y {bot[a:b + 1].max()}")
if '--pic' in sys.argv:
    y0, y1 = max(yu.min() - 40, 0), min(bot.max() + 40, m.shape[0]); x0, x1 = max(xu.min() - 40, 0), min(xu.max() + 40, m.shape[1]); c = m[y0:y1, x0:x1].copy()
    for x in (xa, xb): c[:, x - x0] = [0, 0, 255]
    Image.fromarray(c.astype(np.uint8)).resize(((x1 - x0) * 2, (y1 - y0) * 2), Image.NEAREST).save(sys.argv[sys.argv.index('--pic') + 1])
