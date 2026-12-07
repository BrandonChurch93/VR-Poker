#!/usr/bin/env python3
"""vopen.py <plain still> <mask still> [name]: B2676 (1) and (2), Vince's opening at the laugh's peak, read from the part mask's still (maskhead.py: upper row
255, 15, 19; lower row 156, 221, 86; tongue 242, 218, 102) and the plain still, over the columns where both rows of teeth show:
  OPENING OVER UPPER  the gap between the rows (the upper row's bottom px to the lower row's top px, median over the columns) over the upper strip's height
                      (median px of the upper row in those columns). Bar 1.6 to 1.9; the copy of F2 reads 1.7 by both readers.
  LOWER OVER UPPER    the lower strip's median over the upper's, as vlow.py. Bar 0.5 to 0.7.
  WHOLE               upper strip + gap + lower strip in upper strips: what the lips leave open. With the lower row at 0.7 the gap cannot fall under WHOLE - 1.7.
  FIRST LIFT          where the dark first lifts toward the tongue: down each column's gap, lum (0.299, 0.587, 0.114) smoothed over 3 px, the first px at or over
                      DARK + 0.1 of (TONGUE less DARK) (DARK the gap's 5th centile, TONGUE the median of its lowest 30 percent), as a share of the gap from
                      the upper row (0) to the lower row (1); median over the columns whose range is 12 lum or more. Bar 0.40 to 0.55.
  TONGUE TOP BY MASK  the tongue's first px down each column's gap by the part mask, as a share of the gap (0 the upper row, 1 the lower row), median over the
                      columns that carry 3 px or more of it. Added with VT19: once the lining carries a fall of shade, FIRST LIFT reads the lining's lift and
                      no longer the tongue's top; this row reads the tongue alone. Same bar, 0.40 to 0.55.
  TONGUE ACROSS       of the columns where both rows show, the share that carries 3 px or more of the tongue in the gap, and the longest run of columns
                      without it at the picture's left end and right end of the lower row ("no black to its right")."""
import sys, numpy as np
from PIL import Image
P = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(float); m = np.array(Image.open(sys.argv[2]).convert('RGB')).astype(float); name = sys.argv[3] if len(sys.argv) > 3 else sys.argv[1]
r1 = np.linalg.norm(m - np.array([255., 15., 19.]), axis=2) < 14; r2 = np.linalg.norm(m - np.array([156., 221., 86.]), axis=2) < 14; tg = np.linalg.norm(m - np.array([242., 218., 102.]), axis=2) < 30
up, lo = sorted([r1, r2], key=lambda r: np.nonzero(r)[0].mean())
lum = P @ np.array([.299, .587, .114]); cu, cl = up.sum(axis=0), lo.sum(axis=0); cols = np.nonzero((cu > 0) & (cl > 0))[0]
gaps, lifts, has, tops = [], [], [], []
for x in cols:
    yb = np.nonzero(up[:, x])[0].max(); yt = np.nonzero(lo[:, x])[0].min(); g = yt - yb - 1; gaps.append(g); has.append(int(tg[yb + 1:yt, x].sum()) >= 3)
    if g < 8: continue
    tt = np.nonzero(tg[yb + 1:yt, x])[0]
    if len(tt) >= 3: tops.append(tt[0] / g)
    col = np.convolve(lum[yb + 3:yt - 2, x], np.ones(3) / 3, mode='same'); dark = np.percentile(col, 5); tongue = np.median(col[int(len(col) * 0.7):])
    if tongue - dark < 12: continue
    i = np.nonzero(col >= dark + 0.1 * (tongue - dark))[0]; i = i[i > np.argmin(col[:max(len(col) // 2, 1)])] if len(i) else i
    if len(i): lifts.append((i[0] + 2) / g)
gap, hu, hl = float(np.median(gaps)), float(np.median(cu[cols])), float(np.median(cl[cols])); has = np.array(has)
def run(a):
    n = 0
    for v in a:
        if v: break
        n += 1
    return n
fl = f"{np.median(lifts):.2f} ({np.percentile(lifts, 25):.2f} to {np.percentile(lifts, 75):.2f}) over {len(lifts)} columns" if lifts else 'no column with a range of 12 lum'
tb = f"{np.median(tops):.2f} ({np.percentile(tops, 25):.2f} to {np.percentile(tops, 75):.2f}) over {len(tops)} columns" if tops else 'no tongue in the gap'
print(f"VOPEN {name}: upper strip {hu:.0f} px, gap {gap:.0f} px, lower strip {hl:.0f} px over {len(cols)} columns: OPENING OVER UPPER {gap / hu:.2f}; LOWER OVER UPPER {hl / hu:.2f}; WHOLE {(hu + gap + hl) / hu:.2f} (with the lower row at 0.70 the gap cannot fall under {(hu + gap + hl) / hu - 1.7:.2f}); TONGUE TOP BY MASK, the read of the tongue's top since VT21 (B2831 (3): the lining carries a fall of shade from VT19 on, so the first lift of the dark is the lining's and not the tongue's) {tb}; FIRST LIFT, the read until VT21, printed beside it and no longer the read {fl}; TONGUE ACROSS {has.mean():.2f} of the columns, without it {run(has)} columns at the left end and {run(has[::-1])} at the right end")
