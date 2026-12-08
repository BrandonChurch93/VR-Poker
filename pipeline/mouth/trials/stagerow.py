#!/usr/bin/env python3
"""stagerow.py <name and tier> <tree and light> <plain still> <part mask's still>: the lead's B3261 (2) and B3269 (2) stage bars for Vince's upper row, a row red
first, read this builder's own way on the room's still (the seat's eye, 13.3 degrees, 1280 x 720; the readers' sheet shows it at 2 times, so a px bar "at the
sheet's size" is doubled here). The upper row by the mask (part 1); W its width in columns; a column's height its px of the row; its edge the row's lowest px.
  middle: the median height over 0.40 to 0.60 of W, over W: at most 0.12
  left end: the median height over the leftmost 0.08 of W, over the middle's: at most 0.60
  right rise: (the edge's median y over 0.47 to 0.53 of W less that over 0.88 to 0.93 of W) over W: at least 0.06
  step: the greatest change of the edge between columns 2 apart (4 at the sheet's size), the edge median-filtered over 3 columns, columns with under 20 px at
        the sheet's size left out, 0.03 to 0.93 of W (the toothpick crosses the row beyond it): at most 8 px at the sheet's size
  last tooth: the mean Lum of the row's px in the leftmost 0.08 of W: at least 75
  dark at the corner: in each line the row's leftmost 0.08 of W stands in, from the opening's first px at the left (the mask's five parts) rightward, the px
        before the first px of the upper row at Lum 90 or over (so a tooth that stands dark counts as dark, as a reader sees it); the median over those lines,
        at the sheet's size: at most 10 px
The readers' own cuts may differ (STATED); where they do, the readers decide."""
import sys, numpy as np
from PIL import Image
name, tree = sys.argv[1:3]; A, M = [np.array(Image.open(f).convert('RGB')).astype(float) for f in sys.argv[3:5]]; L = A @ np.array([.299, .587, .114])
u = np.abs(M - [255, 15, 19]).sum(-1) < 40; hol = np.abs(M - [239, 219, 219]).sum(-1) < 40; B = np.zeros(u.shape, bool); B[400:620, 420:800] = True; u &= B
xs = np.nonzero(u.any(0))[0]; x0, x1 = xs[0], xs[-1]; W = x1 - x0 + 1
h = np.array([u[:, x].sum() for x in range(x0, x1 + 1)]); bot = np.array([np.nonzero(u[:, x])[0].max() if u[:, x].any() else -1 for x in range(x0, x1 + 1)], float)
f = lambda a, b: slice(int(a * W), max(int(b * W), int(a * W) + 1))
mid = np.median(h[f(.40, .60)]); left = np.median(h[f(0, .08)]); rise = (np.median(bot[f(.47, .53)]) - np.median(bot[f(.88, .93)])) / W
ok = h >= 10; e = bot.copy(); e[~ok] = np.nan
ef = np.array([np.nanmedian(e[max(i - 1, 0):i + 2]) if np.isfinite(e[max(i - 1, 0):i + 2]).any() else np.nan for i in range(W)])
seg = ef[f(.03, .93)]; d = np.abs(seg[2:] - seg[:-2]); step = 2 * np.nanmax(d); at = int(np.nanargmax(d)) + int(.03 * W) + x0
sel = u.copy(); sel[:, x0 + max(int(.08 * W), 1):] = False; last = L[sel].mean()
op = np.zeros(u.shape, bool)
for c in ((255, 15, 19), (156, 221, 86), (242, 219, 102), (246, 31, 228), (239, 219, 219)): op |= np.abs(M - np.array(c, float)).sum(-1) < 40
op &= B; ys = np.nonzero(sel.any(1))[0]; darks = []
for y in ys:
    xo = np.nonzero(op[y])[0]
    if not len(xo): continue
    x = xo[0]; n = 0
    while x < x1 and not (u[y, x] and L[y, x] >= 90): n += 1; x += 1
    darks.append(n)
dark = 2 * float(np.median(darks))
bars = [("middle height over the width", mid / W, mid / W <= 0.12, "at most 0.12", "%.3f"), ("left end's height over the middle's", left / mid, left / mid <= 0.60, "at most 0.60", "%.2f"),
        ("rise to the right", rise, rise >= 0.06, "at least 0.06", "%.3f"), ("greatest step (px at the sheet's size, at x %d)" % at, step, step <= 8, "at most 8", "%.0f"),
        ("last tooth's mean Lum", last, last >= 75, "at least 75", "%.0f"), ("dark at the corner (px at the sheet's size)", dark, dark <= 10, "at most 10", "%.0f")]
print(f"STAGEROW {name}, read under {tree}: row x {x0}-{x1}, W {W}; " + "; ".join(f"{n} {fm % v} ({b}): {'GREEN' if o else 'RED'}" for n, v, o, b, fm in bars) + f": {sum(o for _, _, o, _, _ in bars)} of 6 GREEN")
