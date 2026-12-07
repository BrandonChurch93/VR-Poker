#!/usr/bin/env python3
"""vright.py <plain still> <mask still> [name]: B2676 (2) and (5), "no black to its right": over the columns where both rows of Vince's teeth show (the part
mask's upper and lower rows, as vopen.py), the lower 0.4 of each column's gap (where a tongue or the mouth's floor would show): its median lum (0.299, 0.587,
0.114). TONGUE COLUMNS: the columns that carry 3 px or more of the tongue in the gap; BARE RIGHT: the run of columns without it at the picture's right end.
Printed: the two medians, BARE OVER TONGUE (1 = the same tone; under 0.5 reads as black beside the tongue), and the bare run's fall of shade: its median lum in
the gap's upper third, middle third and lower third (one tone when the three stand within 5 lum)."""
import sys, numpy as np
from PIL import Image
P = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(float); m = np.array(Image.open(sys.argv[2]).convert('RGB')).astype(float); name = sys.argv[3] if len(sys.argv) > 3 else sys.argv[1]
r1 = np.linalg.norm(m - np.array([255., 15., 19.]), axis=2) < 14; r2 = np.linalg.norm(m - np.array([156., 221., 86.]), axis=2) < 14; tg = np.linalg.norm(m - np.array([242., 218., 102.]), axis=2) < 30
up, lo = sorted([r1, r2], key=lambda r: np.nonzero(r)[0].mean()); lum = P @ np.array([.299, .587, .114]); cols = np.nonzero((up.sum(0) > 0) & (lo.sum(0) > 0))[0]
rows = []
for x in cols:
    yb = np.nonzero(up[:, x])[0].max(); yt = np.nonzero(lo[:, x])[0].min(); g = yt - yb - 1
    if g < 8: rows.append(None); continue
    col = lum[yb + 1:yt, x]; has = int(tg[yb + 1:yt, x].sum()) >= 3
    rows.append((has, float(np.median(col[int(0.6 * g):])), float(np.median(col[:g // 3])), float(np.median(col[g // 3:2 * g // 3])), float(np.median(col[2 * g // 3:]))))
k = len(rows)
while k > 0 and (rows[k - 1] is None or not rows[k - 1][0]): k -= 1
bare = [r for r in rows[k:] if r]; ton = [r for r in rows if r and r[0]]
if not bare: print(f'VRIGHT {name}: no bare columns at the right end; tongue columns {len(ton)}'); sys.exit()
b = np.median([r[1] for r in bare]); t = np.median([r[1] for r in ton])
print(f"VRIGHT {name}: tongue columns {len(ton)}, their lower gap lum {t:.1f}; bare columns at the right {len(bare)}, their lower gap lum {b:.1f}; BARE OVER TONGUE {b / t:.2f}; the bare run's upper / middle / lower third lum {np.median([r[2] for r in bare]):.1f} / {np.median([r[3] for r in bare]):.1f} / {np.median([r[4] for r in bare]):.1f}")
