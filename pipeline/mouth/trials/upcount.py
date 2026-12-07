#!/usr/bin/env python3
"""upcount.py <still> <x0,y0,x1,y1> [name] [mask still]: B2776, counts on Sal's mouth in one lit still (no mask): the teeth's px are the pale px of the box (lum 90 or more,
saturation 0.45 or less; the cigar's band is cut off by taking only the largest piece, joined across 8 columns of dark, whose middle lies in the box's upper 0.6; give a box that ends before the cigar's band). Printed:
With a mask still (the same view of the head painted by part, maskhead.py) the upper row is the mask's upper-row px (254,14,18) and LOWER counts the mask's
lower-row px (158,222,86) in the box; the lum is read from the lit still.
  ROW      the upper row's columns, its height (median px), its top line's and foot line's slope in px a 100 columns;
  TEETH    the dark lines between teeth: columns where the row's mean lum falls 6 or more under both neighbours' crests (smoothed over 3 columns); teeth = lines + 1;
  GAPS     runs of 3 or more columns inside the row's reach where the row's height falls under 0.4 of the median (a V-gap or a missing tooth), with their widths;
  FLAT     the teeth (the runs between dark lines, 8 columns or wider) whose foot is level within 1 px over 0.8 of their width: n of N;
  LIP      the upper lip's edge over the row (the row's top px by column): corners = turns of the line of 3 px or more of rise or fall;
  LOWER    pale px of the box lying 12 px or more under the row's foot at their column (a lower row seen), in px."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
p = sys.argv[1]; box = [int(v) for v in sys.argv[2].split(',')]; name = sys.argv[3] if len(sys.argv) > 3 else p.split('/')[-1]
A = np.array(Image.open(p).convert('RGB').crop(box)).astype(float); lum = 0.299 * A[..., 0] + 0.587 * A[..., 1] + 0.114 * A[..., 2]
mx, mn = A.max(-1), A.min(-1); sat = (mx - mn) / np.maximum(mx, 1); pale = (lum >= 90) & (sat <= 0.45)
maskp = sys.argv[4] if len(sys.argv) > 4 else None
if maskp:
    Mk = np.array(Image.open(maskp).convert('RGB').crop(box)).astype(float)
    row = ((Mk - np.array([254, 14, 18.0])) ** 2).sum(-1) < 30 ** 2; lowmask = ((Mk - np.array([158, 222, 86.0])) ** 2).sum(-1) < 30 ** 2
else:
    lab, n = ndimage.label(ndimage.binary_dilation(pale, structure=np.ones((1, 9))), structure=np.ones((3, 3)))
    if n == 0: print(f'UPCOUNT {name}: no pale px'); sys.exit()
    lab = lab * pale; sizes = ndimage.sum(pale, lab, range(1, n + 1)); H = A.shape[0]
    best = None
    for i_ in np.argsort(-sizes):
        ys, xs_ = np.nonzero(lab == i_ + 1)
        if ys.mean() < H * 0.6: best = i_ + 1; break
    row = lab == best
cols = np.nonzero(row.any(0))[0]; x0, x1 = cols.min(), cols.max()
top = np.array([np.nonzero(row[:, x])[0].min() if row[:, x].any() else -1 for x in range(x0, x1 + 1)]); foot = np.array([np.nonzero(row[:, x])[0].max() if row[:, x].any() else -1 for x in range(x0, x1 + 1)])
ht = np.where(top >= 0, foot - top + 1, 0); med = float(np.median(ht[ht > 0])); ok = ht > 0; xs = np.arange(x0, x1 + 1)
sl = lambda v: float(np.polyfit(xs[ok], v[ok], 1)[0] * 100)
ml = np.array([lum[:, x][row[:, x]].mean() if row[:, x].any() else 0 for x in range(x0, x1 + 1)]); sm = np.convolve(ml, np.ones(3) / 3, 'same')
lines = []
for i in range(2, len(sm) - 2):
    if sm[i] <= sm[i - 1] and sm[i] <= sm[i + 1] and sm[i] < sm[i + 1] + 1e-9:
        l = sm[max(0, i - 9):i].max(); r = sm[i + 1:i + 10].max()
        if l - sm[i] >= 6 and r - sm[i] >= 6 and (not lines or i - lines[-1] >= 4): lines.append(i)
gaps = []; i = 0
while i < len(ht):
    if ht[i] < 0.4 * med:
        j = i
        while j < len(ht) and ht[j] < 0.4 * med: j += 1
        if j - i >= 3 and i > 0 and j < len(ht): gaps.append((int(xs[i] + box[0]), j - i))
        i = j
    else: i += 1
cuts = [0] + lines + [len(ht)]; flat = 0; wide = 0
for a, b in zip(cuts[:-1], cuts[1:]):
    if b - a < 8: continue
    wide += 1; f = foot[a + 1:b - 1]; f = f[f >= 0]
    if len(f) and (np.abs(f - np.median(f)) <= 1).mean() >= 0.8: flat += 1
t = top.astype(float); t[~ok] = np.nan; t = t[ok]; corners = 0; last = t[0]; dirn = 0
for v in t[1:]:
    if dirn >= 0 and v <= last - 3 and dirn == 1: corners += 1
    if v >= last + 3:
        if dirn == -1: corners += 1
        dirn = 1; last = v
    elif v <= last - 3:
        if dirn == 1: corners += 0
        dirn = -1; last = v
    elif (dirn == 1 and v > last) or (dirn == -1 and v < last): last = v
low = 0
for k, x in enumerate(range(x0, x1 + 1)):
    if foot[k] >= 0: low += int(pale[foot[k] + 12:, x].sum())
if maskp: low = int(lowmask.sum())
print(f"UPCOUNT {name}: ROW {int(ok.sum())} columns (x {x0 + box[0]} to {x1 + box[0]}), height {med:.0f} px, top line slope {sl(top):+.1f}, foot line slope {sl(foot):+.1f} px a 100 columns; TEETH dark lines {len(lines)} (teeth {len(lines) + 1}); GAPS {len(gaps)} {gaps}; FLAT {flat} of {wide} teeth with a level foot; LIP corners {corners}; LOWER {low} px")
