#!/usr/bin/env python3
"""lowlines.py <lit still> <parts picture> <x0,y0,x1,y1> [label]: B4603 (A): the lines between the lower teeth, by part.
The lower strip is read as rq3 read it on m353 (teeth-like px: G/R at least 0.76, S under 0.32, Lum at least 80; Lum = 0.2126 R + 0.7152 G +
0.0722 B), here in the lower row's own px box of the parts picture (green), so no outline of the opening is needed. For each column of the
strip: the span from the strip's top to its bottom (the median of the green px's top and bottom over 5 columns either side), the mean Lum of
the lit still over that span, and which part fills the px of that span. Parting as rq3: a column's mean Lum over the median of the columns';
a dip is a run of columns under 0.80; the strip's 2 end columns a side are left out. For each dip: its columns, its lowest share, and the px of its columns by part with each part's mean Lum.
No file is written; the print is the record."""
import sys, numpy as np
from PIL import Image
lit = np.asarray(Image.open(sys.argv[1]).convert("RGB")).astype(float); par = np.asarray(Image.open(sys.argv[2]).convert("RGB")).astype(int)
x0, y0, x1, y1 = [int(v) for v in sys.argv[3].split(",")]; label = sys.argv[4] if len(sys.argv) > 4 else ""
lit = lit[y0:y1, x0:x1]; par = par[y0:y1, x0:x1]
# the parts picture's colours as the draw gives them (proofP.mjs --parts, its PAL after the tone curve), MEASURED on VT69's film laugh; gum not in sight there, its colour is a guess
NAMES = {"skin": (208, 191, 191), "upper row": (252, 13, 16), "lower row": (156, 221, 86), "tongue": (242, 219, 102), "gum": (252, 13, 252), "lining": (239, 219, 219)}
dist = np.stack([np.abs(par - np.array(c)).sum(2) for c in NAMES.values()], 0); best = dist.argmin(0); ok = dist.min(0) <= 45  # a px is a part's when its colour is within 45 levels (summed) of it
masks = {k: ok & (best == i) for i, k in enumerate(NAMES)}
masks["other (the pick, the lit meshes without parts, mixed edge px)"] = ~ok
low = masks["lower row"]
cols = np.nonzero(low.sum(0) >= 2)[0]
if not len(cols): print(label, "no lower row px"); sys.exit(0)
# the longest run of columns holding the row
runs = np.split(cols, np.nonzero(np.diff(cols) > 3)[0] + 1); run = max(runs, key=len); xa, xb = run[0] + 2, run[-1] - 2  # the strip's 2 end columns a side are left out: mixed px of the row's ends, not a line between teeth
top = np.full(par.shape[1], np.nan); bot = np.full(par.shape[1], np.nan)
for x in range(xa, xb + 1):
    ys = np.nonzero(low[:, x])[0]
    if len(ys): top[x], bot[x] = ys[0], ys[-1]
Lum = 0.2126 * lit[..., 0] + 0.7152 * lit[..., 1] + 0.0722 * lit[..., 2]
col = []; spans = {}
for x in range(xa, xb + 1):
    w = slice(max(xa, x - 5), min(xb, x + 5) + 1); t = int(np.nanmedian(top[w])); b = int(np.nanmedian(bot[w])); spans[x] = (t, b)
    col.append(Lum[t:b + 1, x].mean())
col = np.array(col); med = np.median(col); share = col / med
print(f"{label}: lower row's px box x {xa}..{xb} ({xb - xa + 1} columns), strip's median column Lum {med:.1f}; darkest column {share.min():.2f} of it at x {xa + int(share.argmin())}")
under = share < 0.80; dips = []; i = 0
while i < len(under):
    if under[i]:
        j = i
        while j + 1 < len(under) and under[j + 1]: j += 1
        dips.append((xa + i, xa + j)); i = j + 1
    else: i += 1
print(f"{label}: dips under 0.80: {len(dips)}")
tot = {k: 0 for k in masks}; totl = {k: 0.0 for k in masks}
for (a, b) in dips:
    cnt = {k: 0 for k in masks}; lum = {k: 0.0 for k in masks}
    for x in range(a, b + 1):
        t, bb = spans[x]
        for k, m in masks.items():
            sel = m[t:bb + 1, x]; cnt[k] += int(sel.sum()); lum[k] += float(Lum[t:bb + 1, x][sel].sum())
    n = sum(cnt.values()); s = "; ".join(f"{k} {cnt[k]} px ({cnt[k] / n:.2f}) mean Lum {lum[k] / cnt[k]:.0f}" for k in masks if cnt[k])
    print(f"  dip x {a}..{b} ({b - a + 1} columns), lowest {share[a - xa:b - xa + 1].min():.2f}: {s}")
    for k in masks: tot[k] += cnt[k]; totl[k] += lum[k]
n = sum(tot.values())
if n: print(f"{label}: all dips together, {n} px: " + "; ".join(f"{k} {tot[k]} px ({tot[k] / n:.2f}) mean Lum {totl[k] / tot[k]:.0f}" for k in masks if tot[k]))
# the strip outside the dips, by part
cnt = {k: 0 for k in masks}; lum = {k: 0.0 for k in masks}
for x in range(xa, xb + 1):
    if under[x - xa]: continue
    t, bb = spans[x]
    for k, m in masks.items():
        sel = m[t:bb + 1, x]; cnt[k] += int(sel.sum()); lum[k] += float(Lum[t:bb + 1, x][sel].sum())
n = sum(cnt.values()); print(f"{label}: the strip outside the dips, {n} px: " + "; ".join(f"{k} {cnt[k]} px ({cnt[k] / n:.2f}) mean Lum {lum[k] / cnt[k]:.0f}" for k in masks if cnt[k]))
