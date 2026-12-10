#!/usr/bin/env python3
"""mn1_bars.py <base laugh close> <trial laugh close> <base spoken close> <trial spoken close> [<base laugh seat70> <trial laugh seat70>]
B5736: the bars (i), (ii), (iii), (iv), (vi) of the film trial mn1, read on stills of 1600 x 900 (the sheet's cut 642,443 to 962,661 for the close ones,
660,341 to 980,559 at 70 degrees). Teeth by colour and the opening as pipeline/mouth/teethlip.py takes them (as mid.py and prof.py of b451351a).
  W = the opening's width, mid = its middle column. lip(c), low(c) = the first and last row of the upper teeth piece in column c; show = low - lip + 1.
  (i)  level = the most frequent low(c) over mid - 0.10 W .. mid + 0.10 W; the notch = the joined run of columns with low(c) < level that holds the
       column of the least low within 0.03 W of mid; depth = level - that least low; width = the run's columns. BAR: depth 3 to 4 px, width 9 or under.
  (ii) show on the notch column as mail 226 read it: the middle of show(mid - 1), show(mid), show(mid + 1). BAR: 18 px or under.
       Beside, NO BAR: the same at the notch's own column (the least low's column and its two neighbours).
  (iii) show at k = -0.08, -0.04, +0.04, +0.08 (column mid + k W, the middle of 3). BAR: each within 1 px of the base's.
  (iv) band = px between the last red and lit px above and the first tooth px, in the 7 columns k = -0.12 .. +0.12. BAR: 0 in each.
       px of the cut that differ between base and trial by more than 8 of 255 in any channel, outside the notch's box (the trial's notch columns
       widened by 3 each side, rows level - 8 to level + 3). BAR: 0 (so no px of the lower teeth, the lip or the band moves).
  (vi) spoken close: BAR: no column of the upper teeth piece that shows 3 px or more on the base shows under 3 px on the trial.
       Printed beside: the columns under 3 px on each, the least show over mid - 0.10 W .. mid + 0.10 W on each.
  At 70 degrees, NO BAR: the px that differ by more than 8 and their box.
Every bar is printed for the base too; run with the base named twice it reads the base alone (the row seen red before the build)."""
import sys, math, numpy as np
from PIL import Image
from scipy import ndimage as ndi
CLOSE = (642, 443, 962, 661); FAR = (660, 341, 980, 559)
med = lambda v: sorted(v)[len(v) // 2]
def read(f, box):
    X0, Y0, X1, Y1 = box; a = np.asarray(Image.open(f).convert('RGB')).astype(float)[Y0:Y1, X0:X1]; R, G, B = a[..., 0], a[..., 1], a[..., 2]; H, Wd = R.shape
    lum = 0.299 * R + 0.587 * G + 0.114 * B; l7 = 0.2126 * R + 0.7152 * G + 0.0722 * B; mx = a.max(2); mn = a.min(2); sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1), 0)
    d = np.maximum(mx - mn, 1e-9); hue = np.where(mx == R, ((G - B) / d) % 6, np.where(mx == G, (B - R) / d + 2, (R - G) / d + 4)) * 60
    teeth = (hue >= 17) & (hue <= 45) & (sat < 0.47) & (lum >= 90); l, n = ndi.label(teeth); objs = ndi.find_objects(l); size = [int((l[sl] == i).sum()) for i, sl in enumerate(objs, 1)]
    up = max((i for i, sl in enumerate(objs, 1) if sl[0].start > 0 and sl[1].start > 0 and sl[0].stop < H and sl[1].stop < Wd and sl[0].stop - sl[0].start < 0.3 * H), key=lambda i: size[i - 1])
    U = l == up; ys, xs = np.nonzero(U); dl, dn = ndi.label((lum < 50) | U, structure=np.ones((3, 3))); op = dl == dl[ys[0], xs[0]]; oys, oxs = np.nonzero(op)
    x0, x1 = int(oxs.min()), int(oxs.max()); W = x1 - x0 + 1; mid = (x0 + x1) >> 1; red = (G < 0.75 * R) & (l7 >= 50) & ~teeth
    lip = {}; low = {}
    for c in range(int(xs.min()), int(xs.max()) + 1):
        u = np.nonzero(U[:, c])[0]
        if len(u): lip[c] = int(u.min()); low[c] = int(u.max())
    return dict(a=a, U=U, W=W, mid=mid, lip=lip, low=low, red=red, x=(int(xs.min()), int(xs.max())), px=int(U.sum()))
def show(r, c): return r['low'][c] - r['lip'][c] + 1
def show3(r, c): return med([show(r, c + dc) for dc in (-1, 0, 1)])
def notch(r):
    W, mid = r['W'], r['mid']; cs = range(mid - int(0.10 * W), mid + int(0.10 * W) + 1); lows = [r['low'][c] for c in cs]; level = max(set(lows), key=lows.count)
    near = range(mid - int(0.03 * W), mid + int(0.03 * W) + 1); c0 = min(near, key=lambda c: (r['low'][c], abs(c - mid))); depth = level - r['low'][c0]
    a = b = c0
    while r['low'].get(a - 1, level) < level: a -= 1
    while r['low'].get(b + 1, level) < level: b += 1
    return level, c0, depth, (a, b) if depth > 0 else (c0, c0 - 1)
def band(r, c):
    y = r['lip'][c] - 1; n = 0
    while y >= 0 and not r['red'][y, c]: n += 1; y -= 1
    return n
A = sys.argv[1:]; bl, tl, bs, ts = (read(A[0], CLOSE), read(A[1], CLOSE), read(A[2], CLOSE), read(A[3], CLOSE)); ok = {}
for nm, r in (('base', bl), ('trial', tl)):
    level, c0, depth, (a, b) = notch(r); r['notch'] = (level, c0, depth, a, b)
    print(f"{nm} laugh close: W {r['W']}, mid x {r['mid']}, upper teeth x {r['x'][0]}-{r['x'][1]}, {r['px']} px; level y {level}; the notch's least low y {r['low'][c0]} at x {c0}; (i) depth {depth} px, width {b - a + 1} columns (x {a} to {b}): {'HOLDS' if 3 <= depth <= 4 and b - a + 1 <= 9 else 'MISSED'}")
    s2 = show3(r, r['mid']); print(f"{nm} laugh close: (ii) tooth showing on the notch column (x {r['mid'] - 1} to {r['mid'] + 1}): {s2} px = {s2 / r['W']:.3f} W: {'HOLDS' if s2 <= 18 else 'MISSED'}; beside, no bar, at the notch's own column (x {c0 - 1} to {c0 + 1}): {show3(r, c0)} px")
    if nm == 'trial': ok['i'] = 3 <= depth <= 4 and b - a + 1 <= 9; ok['ii'] = s2 <= 18
ks = (-0.08, -0.04, 0.04, 0.08); col = lambda r, k: int(math.floor(r['mid'] + k * r['W'] + 0.5))
sb = [show3(bl, col(bl, k)) for k in ks]; st = [show3(tl, col(tl, k)) for k in ks]; ok['iii'] = all(abs(x - y) <= 1 for x, y in zip(sb, st))
print(f"(iii) tooth showing at k -0.08, -0.04, +0.04, +0.08: base {sb}, trial {st}: {'HOLDS' if ok['iii'] else 'MISSED'}")
k7 = (-0.12, -0.08, -0.04, 0, 0.04, 0.08, 0.12); bb = [band(bl, col(bl, k)) for k in k7]; bt = [band(tl, col(tl, k)) for k in k7]
level, c0, depth, a, b = tl['notch']; dif = np.abs(tl['a'] - bl['a']).max(2); m8 = dif > 8; ys, xs = np.nonzero(m8); box = (a - 3, level - 8, b + 3, level + 3)
out = m8.copy(); out[box[1]:box[3] + 1, box[0]:box[2] + 1] = False; ok['iv'] = all(v == 0 for v in bt) and int(out.sum()) == 0
print(f"(iv) dark band over the row at k -0.12 .. +0.12: base {bb}, trial {bt}; px differing by more than 8: {int(m8.sum())}" + (f", box x {xs.min()}-{xs.max()} y {ys.min()}-{ys.max()}, greatest {int(dif.max())}" if len(xs) else "") + f"; outside the notch's box x {box[0]}-{box[2]} y {box[1]}-{box[3]}: {int(out.sum())}: {'HOLDS' if ok['iv'] else 'MISSED'}")
under = lambda r: [c for c in sorted(r['low']) if show(r, c) < 3]; ub, ut = under(bs), under(ts); new = [c for c in ut if c in bs['low'] and show(bs, c) >= 3] + [c for c in bs['low'] if show(bs, c) >= 3 and c not in ts['low']]
lst = lambda r: min(show(r, c) for c in range(r['mid'] - int(0.10 * r['W']), r['mid'] + int(0.10 * r['W']) + 1) if c in r['low'])
ok['vi'] = not new; ds = np.abs(ts['a'] - bs['a']).max(2) > 8; sy, sx = np.nonzero(ds)
print(f"(vi) spoken close: base W {bs['W']}, upper teeth x {bs['x'][0]}-{bs['x'][1]}, {bs['px']} px, columns under 3 px: {len(ub)} ({ub[:12]}); trial upper teeth x {ts['x'][0]}-{ts['x'][1]}, {ts['px']} px, columns under 3 px: {len(ut)} ({ut[:12]}); columns of 3 px or more on the base that show under 3 px on the trial: {len(new)} {new[:12]}: {'HOLDS' if ok['vi'] else 'MISSED'}; least show over mid - 0.10 W .. mid + 0.10 W: base {lst(bs)} px, trial {lst(ts)} px; px differing by more than 8: {int(ds.sum())}" + (f", box x {sx.min()}-{sx.max()} y {sy.min()}-{sy.max()}" if len(sx) else ""))
if len(A) >= 6:
    fa = np.asarray(Image.open(A[4]).convert('RGB')).astype(float)[FAR[1]:FAR[3], FAR[0]:FAR[2]]; fb = np.asarray(Image.open(A[5]).convert('RGB')).astype(float)[FAR[1]:FAR[3], FAR[0]:FAR[2]]
    df = np.abs(fa - fb).max(2); fy, fx = np.nonzero(df > 8); print(f"laugh from the seat at 70 degrees, no bar: px differing by more than 8: {len(fx)}" + (f", box x {fx.min()}-{fx.max()} y {fy.min()}-{fy.max()}, greatest {int(df.max())}" if len(fx) else "") + f"; differing at all: {int((df > 0).sum())}")
print("BARS read here: " + ', '.join(f"({k}) {'HOLDS' if v else 'MISSED'}" for k, v in ok.items()))
