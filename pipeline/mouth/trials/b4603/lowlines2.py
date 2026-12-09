#!/usr/bin/env python3
"""lowlines2.py <lit still> <parts picture> <x0,y0,x1,y1> [label]: B4636, a print beside lowlines.py, no bar: the same strip, the same span and the same
parting (a column's mean Lum over the median column's; a dip is a run under 0.80; 2 end columns a side left out), reckoned three ways for each column:
 all   : every px of the span (lowlines.py's way; bar (a) is read on this one);
 row   : the px of the span that are the lower row's in the parts picture;
 teeth : the px of the span that are teeth-like as rq3 read m353 (G/R at least 0.76, S under 0.32, Lum at least 80).
A column with no px of the kind is left out of that way's count and said."""
import sys, numpy as np
from PIL import Image
lit = np.asarray(Image.open(sys.argv[1]).convert("RGB")).astype(float); par = np.asarray(Image.open(sys.argv[2]).convert("RGB")).astype(int)
x0, y0, x1, y1 = [int(v) for v in sys.argv[3].split(",")]; label = sys.argv[4] if len(sys.argv) > 4 else ""
lit = lit[y0:y1, x0:x1]; par = par[y0:y1, x0:x1]
low = np.abs(par - np.array((156, 221, 86))).sum(2) <= 45
cols = np.nonzero(low.sum(0) >= 2)[0]; runs = np.split(cols, np.nonzero(np.diff(cols) > 3)[0] + 1); run = max(runs, key=len); xa, xb = run[0] + 2, run[-1] - 2
top = np.full(par.shape[1], np.nan); bot = np.full(par.shape[1], np.nan)
for x in range(xa, xb + 1):
    ys = np.nonzero(low[:, x])[0]
    if len(ys): top[x], bot[x] = ys[0], ys[-1]
Lum = 0.2126 * lit[..., 0] + 0.7152 * lit[..., 1] + 0.0722 * lit[..., 2]; mx = lit.max(2); mn = lit.min(2); S = (mx - mn) / np.maximum(mx, 1)
teeth = (lit[..., 1] / np.maximum(lit[..., 0], 1) >= 0.76) & (S < 0.32) & (Lum >= 80)
for name, mask in (("all", np.ones(low.shape, bool)), ("row", low), ("teeth", teeth)):
    col = []; none = 0
    for x in range(xa, xb + 1):
        w = slice(max(xa, x - 5), min(xb, x + 5) + 1); t = int(np.nanmedian(top[w])); b = int(np.nanmedian(bot[w])); m = mask[t:b + 1, x]
        if m.any(): col.append(Lum[t:b + 1, x][m].mean())
        else: col.append(np.nan); none += 1
    col = np.array(col); med = np.nanmedian(col); share = col / med; under = share < 0.80; dips = int((under[1:] & ~under[:-1]).sum() + under[0])
    print(f"{label}, {name}: median column Lum {med:.1f}; darkest column {np.nanmin(share):.2f} at x {xa + int(np.nanargmin(share))}; dips under 0.80: {dips}; columns with no such px: {none}")
