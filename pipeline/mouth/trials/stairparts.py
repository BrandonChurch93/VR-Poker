#!/usr/bin/env python3
"""stairparts.py <name> <tree> <teeth still | copy>: B3395 (4), by parts: what carries the rise of the upper row's lower edge from the front pair's middle to
the row's left end: the teeth's own lower edges (each tooth's edge as a line through its columns' lowest px: its rise over its width) or the steps between
neighbours (the jump of that line from one tooth's end to the next tooth's start). The still is vteeth.sh's or vang.sh's (each upper tooth a flat colour, the
front pair red); with `copy` the /tmp copy of F2 is read, its teeth parted at f2count.py's lines. Printed, the front pair's left tooth first and then
outward: each tooth's width, its edge's own rise (px, plus = rising toward the row's end), the step to the next; then the sums and the steps' share.
The 2 columns at each end of a tooth are left out of its line (the rounded corner)."""
import sys, numpy as np
from PIL import Image
name, tree, f = sys.argv[1:4]
def line(xs, ys):
    xs = np.array(xs, float); ys = np.array(ys, float)
    if len(xs) > 6: xs, ys = xs[2:-2], ys[2:-2]
    if len(xs) < 2: return None
    k, c = np.polyfit(xs, ys, 1); return k, c, xs.min() - 2, xs.max() + 2
teeth = []  # each: list of (x, bottom y), left to right in the picture
if f == 'copy':
    from scipy import ndimage
    A = np.array(Image.open('/tmp/apcopy/F2.png').convert('RGB').crop((1650, 480, 1940, 648))).astype(float); L = A @ np.array([.299, .587, .114])
    sat = (A.max(2) - A.min(2)) / np.maximum(1, A.max(2)); m = (L > 95) & (sat < 0.35); box = np.zeros(m.shape, bool); box[50:125, 60:235] = True; m &= box
    lab, n = ndimage.label(m); up = lab == (1 + int(np.argmax(ndimage.sum(m, lab, range(1, n + 1))))); cols = np.nonzero(up.any(0))[0]; x0, x1 = cols.min(), cols.max()
    prof = np.array([L[up[:, x], x].mean() for x in range(x0, x1 + 1)])
    dips = [i for i in range(3, len(prof) - 3) if prof[i] <= prof[i - 3] - 5 and prof[i] <= prof[i + 3] - 5 and prof[i] == prof[max(0, i - 3):i + 4].min()]; md = []
    for d in dips:
        if not md or d - md[-1] >= 5: md.append(d)
    ed = [0] + md + [len(prof)]; w = np.diff(ed); k = int(np.argmax(w[:-1] + w[1:]))
    for a, b in zip(ed[:k + 1], ed[1:k + 2]): teeth.append([(x0 + i, np.nonzero(up[:, x0 + i])[0].max()) for i in range(a + (1 if a else 0), b)])
    teeth = teeth[::-1]  # the front pair's left tooth first, then outward
else:
    A = np.array(Image.open(f).convert('RGB')).astype(int); box = np.zeros(A.shape[:2], bool); box[400:620, 420:800] = True
    red = (np.abs(A - np.array([255, 15, 19])).sum(2) < 30) & box; rx = np.nonzero(red.any(0))[0]; r0, r1 = rx.min(), rx.max(); mid = (r0 + r1) // 2
    teeth.append([(x, np.nonzero(red[:, x])[0].max()) for x in range(r0, mid) if red[:, x].any()])
    key = A[..., 0] * 65536 + A[..., 1] * 256 + A[..., 2]; parts = [[156, 221, 86], [242, 219, 102], [246, 31, 228], [239, 219, 219], [208, 191, 191]]; side = []
    for v, c in zip(*np.unique(key[box & ~red], return_counts=True)):
        col = np.array([v >> 16, (v >> 8) & 255, v & 255])
        if c < 40 or min(np.abs(col - np.array(p)).sum() for p in parts) < 40 or (col[0] < 40 and col[1] > 200 and col[2] > 200) or col.max() - col.min() < 100: continue
        m = (key == v) & box; xs = np.nonzero(m.any(0))[0]
        if xs.mean() < r0: side.append((xs.mean(), [(x, np.nonzero(m[:, x])[0].max()) for x in xs]))
    teeth += [t for _, t in sorted(side, reverse=True)]
out = []; prev = None; rises = []; steps = []
for t in teeth:
    ln = line([x for x, _ in t], [y for _, y in t])
    if ln is None: continue
    k, c, xa, xb = ln; yin, yout = k * xb + c, k * xa + c  # the picture's y grows downward; outward = toward smaller x; a rise = y falling
    rise = yin - yout; step = None if prev is None else prev - yin; rises.append(rise)
    if step is not None: steps.append(step)
    out.append(f"{int(xb - xa + 1)} px wide, own rise {rise:+.1f}" + ("" if step is None else f", step from the one before {step:+.1f}")); prev = yout
tot = sum(rises) + sum(steps)
print(f"STAIRPARTS {name}, read under {tree}: the lower edge from the front pair's middle to the left end rises {tot:+.1f} px: the teeth's own edges {sum(rises):+.1f}, the steps between teeth {sum(steps):+.1f} ({100 * sum(steps) / tot if abs(tot) > 0.5 else 0:.0f} percent by steps); the greatest step {max(steps) if steps else 0:+.1f}\n  " + " | ".join(out))
