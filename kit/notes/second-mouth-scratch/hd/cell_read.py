#!/usr/bin/env python3
"""cell_read.py <picture> <x0,y0,x1,y1> <name> [--json out]: a READER of one mouth cell (320 by 218), for the three readings of B2415 (2).
It judges nothing. A band of 25 px columns stands at the middle of the lower lip's red (the largest joined piece of px in the cell's
lower half whose red less green is 90 or more; 70 where none reaches 90). Row by row down the band, the median colour:
  mustache    the longest run of rows under lum 70 that begins in the cell's top 60 rows
  upper lip   from the first row under the mustache at lum 75 or more whose red less green is 50 or more, down while that holds at lum 60
  rim         the rows between the upper lip's last row and the teeth's top
  upper teeth from the first row at lum 60 or more whose red less green is under 50, down while lum is 45 or more and red less green under 55
  inside      the rows next under, lum under 45
and in the whole cell the px under lum 25. A closed mouth (the lower lip comes before any tooth) gets the darkest row between the lips. lum = 0.2126 R + 0.7152 G + 0.0722 B of the picture's px.
"""
import sys, json, numpy as np
from PIL import Image
from scipy.ndimage import label
im = np.asarray(Image.open(sys.argv[1]).convert('RGB').crop(tuple(int(v) for v in sys.argv[2].split(',')))).astype(float)
H, W = im.shape[:2]; lum = im @ np.array([0.2126, 0.7152, 0.0722]); rg = im[..., 0] - im[..., 1]
for t in (90, 70):
    lab, n = label((rg >= t) & (np.arange(H)[:, None] >= H // 2))
    if n: break
big = 1 + int(np.argmax([(lab == i).sum() for i in range(1, n + 1)])); xs = np.nonzero((lab == big).any(0))[0]; cx = int((xs.min() + xs.max()) // 2)
band = im[:, cx - 12:cx + 13]; med = np.median(band, axis=1); L = med @ np.array([0.2126, 0.7152, 0.0722]); R = med[:, 0] - med[:, 1]
dark = L < 70
# the mustache: the longest run of rows under lum 70 that begins in the cell's top 60 rows; the lip is sought under its last row
runs = []; y = 0
while y < 60:
    if dark[y]:
        e = y
        while e < H and dark[e]: e += 1
        runs.append((e - y, y, e)); y = e
    else: y += 1
_, m0, y = max(runs) if runs else (0, 0, 0)
# the upper lip: from the first row under the mustache's top at lum 75 or more whose red less green is 50 or more, while red less green stays 50 or more at lum 60 or more
while y < H and not (L[y] >= 75 and R[y] >= 50): y += 1
lip0 = y
while y < H and R[y] >= 50 and L[y] >= 60: y += 1
lip1 = y                      # the first row under the upper lip
col = lambda r: [int(round(v)) for v in med[r]]
out = dict(cell=sys.argv[3], bandColumns=[cx - 12, cx + 12], mustacheFromRow=int(m0), upperLipRows=[int(lip0), int(lip1 - 1)], pxUnderLum25InTheCell=int((lum < 25).sum()))
# the teeth's top: the first row under the lip at lum 60 or more whose red less green is under 50; a closed mouth where a lip (5 rows of red less green 55 or more) comes first
t0 = lip1; closed = False
while t0 < H and not (L[t0] >= 60 and R[t0] < 50):
    if (R[t0:t0 + 5] >= 55).all() and (L[t0:t0 + 5] >= 60).all(): closed = True; break
    t0 += 1
if closed or t0 >= H:
    seg = L[lip1:t0 + 1]; k = int(lip1 + seg.argmin())
    out['says'] = 'the lower lip comes before any tooth: a closed mouth, no teeth, rim or inside read'
    out['darkestRowBetweenTheLips'] = dict(row=k, lum=round(float(L[k]), 1), colour=col(k), rowsUnderLum45=int((seg < 45).sum()))
else:
    rim = L[lip1:t0]
    out['rim'] = dict(rows=int(t0 - lip1), medianLum=round(float(np.median(rim)), 1) if len(rim) else None, lowestLum=round(float(rim.min()), 1) if len(rim) else None,
                      medianColour=[int(round(v)) for v in np.median(med[lip1:t0], axis=0)] if len(rim) else None, lastLipRow=dict(lum=round(float(L[lip1 - 1]), 1), colour=col(lip1 - 1)))
    te = t0
    while te < H and L[te] >= 45 and R[te] < 55: te += 1
    mid = (t0 + te - 1) // 2
    out['upperTeeth'] = dict(rows=int(te - t0), top=dict(colour=col(t0), lum=round(float(L[t0]), 1)), middle=dict(colour=col(mid), lum=round(float(L[mid]), 1)), lowerEdge=dict(colour=col(te - 1), lum=round(float(L[te - 1]), 1)),
                             medianLum=round(float(np.median(L[t0:te])), 1), medianColour=[int(round(v)) for v in np.median(med[t0:te], axis=0)], lowestLum=round(float(L[t0:te].min()), 1))
    i1 = te
    while i1 < H and L[i1] < 45: i1 += 1
    if i1 - te >= 3:
        rows = np.arange(te, i1); how = 'the rows under lum 45 next under the teeth'
    else:
        cand = np.arange(te, min(H, te + 40)); rows = np.sort(cand[np.argsort(L[cand])[:12]]); how = 'no 3 rows under lum 45 next under the teeth: the 12 darkest of the 40 rows under them'
    px = band[rows].reshape(-1, 3)
    out['inside'] = dict(how=how, rows=[int(rows.min()), int(rows.max())], count=int(len(rows)), meanColour=[int(round(v)) for v in px.mean(0)], meanLum=round(float((px @ np.array([0.2126, 0.7152, 0.0722])).mean()), 1),
                         darkestRow=col(int(rows[np.argmin(L[rows])])), lightestRow=col(int(rows[np.argmax(L[rows])])), redLessGreen=round(float(px[:, 0].mean() - px[:, 1].mean()), 1))
    nx = col(int(rows.max()) + 1) if rows.max() + 1 < H else None; out['firstRowUnderTheInside'] = nx
if '--json' in sys.argv: json.dump(dict(out, rowsMedianColour=[col(r) for r in range(H)]), open(sys.argv[sys.argv.index('--json') + 1], 'w'))
print(json.dumps(out))
