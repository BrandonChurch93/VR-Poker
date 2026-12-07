#!/usr/bin/env python3
"""tstraight.py <stills dir> <tier> <view> <face> [--tol px]: B2303 (3)'s row: the longest straight piece of the tongue's
top outline in the drawn picture, in px. The outline is the topmost tongue px of each column on the part mask
(builtmouth.py's palette), of the tongue's largest patch, taken where the hollow stands 2 to 4 px over it (a column whose top is cut by a tooth or the lip is
left out and ends a piece). A piece is straight when no column of it stands more than `tol` px (default 1.0: the mask's
px are whole) off the line through its two ends; its length is the distance between its ends. Printed too: the
outline's corners (the ends of the straight pieces found greedily from picture-left) and each piece's slope."""
import sys, numpy as np
from PIL import Image
a = sys.argv[1:]; tol = 1.0
if '--tol' in a: i = a.index('--tol'); tol = float(a[i + 1]); a = a[:i] + a[i + 2:]
d, t, v, f = a[:4]
m = np.array(Image.open(f"{d}/sal_{t}_{v}_{f}mask.png").convert('RGB')).astype(float)
to = np.linalg.norm(m - np.array((243, 220, 98), float), axis=2) < 14; ho = np.linalg.norm(m - np.array((239, 219, 219), float), axis=2) < 14
from scipy import ndimage
lab, nl = ndimage.label(to, np.ones((3, 3)))
if nl > 1: to = lab == (1 + int(np.argmax(ndimage.sum(to, lab, range(1, nl + 1)))))   # the tongue's largest patch; stray px of its colour elsewhere are left out
xs = np.nonzero(to.any(0))[0]; Y = {}
for x in xs:
    y = int(np.nonzero(to[:, x])[0].min())
    if y > 3 and ho[y - 4:y - 1, x].any(): Y[int(x)] = y   # the mask's edge px are mixed: the hollow is looked for 2 to 4 px over the top
runs = []; cur = []
for x in range(int(xs.min()), int(xs.max()) + 1):
    if x in Y: cur.append(x)
    elif cur: runs.append(cur); cur = []
if cur: runs.append(cur)
def ok(x0, x1):
    xx = np.arange(x0, x1 + 1); yy = np.array([Y[x] for x in xx], float)
    if x1 == x0: return True
    line = yy[0] + (yy[-1] - yy[0]) * (xx - x0) / (x1 - x0); return float(np.abs(yy - line).max()) <= tol
best = (0.0, 0, 0); corners = []
for r in runs:
    n = len(r)
    for i in range(n):
        j = i
        for k in range(n - 1, i, -1):
            if ok(r[i], r[k]): j = k; break
        L = float(np.hypot(r[j] - r[i], Y[r[j]] - Y[r[i]]))
        if L > best[0]: best = (L, r[i], r[j])
    i = 0
    while i < n - 1:
        j = i + 1
        for k in range(n - 1, i, -1):
            if ok(r[i], r[k]): j = k; break
        corners.append((r[i], Y[r[i]], r[j], Y[r[j]])); i = j
L, x0, x1 = best
print(f"TSTRAIGHT {t} {v} {f}: outline over {len(Y)} columns of {len(xs)} (x {xs.min()}..{xs.max()}) in {len(runs)} run(s); longest straight piece {L:.0f} px (x {x0}..{x1}, y {Y[x0]}..{Y[x1]}), tol {tol}; "
      f"pieces from picture-left: " + ', '.join(f"{np.hypot(c[2] - c[0], c[3] - c[1]):.0f} px at {np.degrees(np.arctan2(-(c[3] - c[1]), c[2] - c[0])):+.0f} deg" for c in corners))
