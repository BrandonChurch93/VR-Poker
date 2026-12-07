#!/usr/bin/env python3
"""vbox.py <plain still> <mask still> [name]: B2861 (5), Vince's rough lining and lower teeth at the laugh, by the part mask (colours as vopen.py) over the
columns where both rows of teeth show:
  UNDER THE TEETH   the px of the gap from 0.10 to 0.45 of its height that are not the tongue's, in the middle 0.6 of the columns: mean r, g, b and Lum
                    (0.299, 0.587, 0.114) and the spread of r (bar: Lum 15 to 22 in the room; the copy 31 to 35, 9 to 10, 8 to 9, Lum 18, spread 6.1)
  BESIDE THE TONGUE the gap's px from 0.45 to 0.95 in the columns with no tongue (lighter than UNDER THE TEETH on the copy)
  RIM OVER TONGUE   in each column with a tongue: the darkest Lum of the 8 px over the tongue's first px, against the median Lum of the gap's px above
                    them (the back) and against the tongue's own 4th to 8th px: a rim is a column whose darkest px is 8 Lum or more under both (bar 0)
  LOWER OVER GAP    the lower row's height in the column over the gap, median (bar 0.22 to 0.30); UPPER OVER GAP beside it
"""
import sys, numpy as np
from PIL import Image
P = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(float); m = np.array(Image.open(sys.argv[2]).convert('RGB')).astype(float); name = sys.argv[3] if len(sys.argv) > 3 else sys.argv[1]
r1 = np.linalg.norm(m - np.array([255., 15., 19.]), axis=2) < 14; r2 = np.linalg.norm(m - np.array([156., 221., 86.]), axis=2) < 14; tg = np.linalg.norm(m - np.array([242., 218., 102.]), axis=2) < 30
up, lo = sorted([r1, r2], key=lambda r: np.nonzero(r)[0].mean())
lum = P @ np.array([.299, .587, .114]); cu, cl = up.sum(axis=0), lo.sum(axis=0); cols = np.nonzero((cu > 0) & (cl > 0))[0]
n = len(cols); mid = cols[int(n * 0.2):int(n * 0.8)]; under, beside, rims, rimd, lg, ug = [], [], 0, [], [], []; ncol = 0
for x in cols:
    yb = np.nonzero(up[:, x])[0].max(); yt = np.nonzero(lo[:, x])[0].min(); g = yt - yb - 1
    if g < 8: continue
    lg.append(cl[x] / g); ug.append(cu[x] / g)
    ys = np.arange(yb + 1, yt); t = tg[ys, x]
    if x in mid:
        a = ys[int(g * 0.10):int(g * 0.45)]; under += [P[y, x] for y in a if not tg[y, x]]
    if t.sum() < 3:
        a = ys[int(g * 0.45):int(g * 0.95)]; beside += [P[y, x] for y in a]
        continue
    t0 = ys[np.nonzero(t)[0][0]]
    if t0 - yb < 14: continue
    ncol += 1; rim = lum[t0 - 8:t0, x].min(); back = np.median(lum[yb + 2:t0 - 8, x]); own = np.median(lum[t0 + 3:t0 + 8, x])
    rimd.append(min(back, own) - rim); rims += int(back - rim >= 8 and own - rim >= 8)
def d(a):
    a = np.array(a); 
    return 'none' if not len(a) else '%.0f, %.0f, %.0f Lum %.1f, spread of r %.1f over %d px' % (*a.mean(0), float((a @ np.array([.299, .587, .114])).mean()), a[:, 0].std(), len(a))
print(f"VBOX {name}: UNDER THE TEETH {d(under)}; BESIDE THE TONGUE {d(beside)}; RIM OVER TONGUE {rims} of {ncol} columns, median depth {np.median(rimd) if rimd else 0:.1f} Lum; LOWER OVER GAP {np.median(lg):.2f}; UPPER OVER GAP {np.median(ug):.2f}")
