#!/usr/bin/env python3
"""AN OPEN HAND SEEN FLAT ON A PLAIN GROUND (the first hand of the approved H3): its fingers against its palm.

  python3 pipeline/look/bench/hands_tools/flat_hand_read.py /tmp/appr/H3.png [x0 y0 x1 y1]   (a /tmp copy: rule 3)

The same reading as hand_prop.py makes of the built file's cut: the middle finger from the mean of its two webs to its
tip, over the palm's breadth a quarter of that length (0.235) toward the wrist from the webs, the thumb left out; and
each finger's length from its webs over its own breadth half way along. Skin: red less blue over 45 and red over 120.
Fingers point up the picture.
"""
import sys
import numpy as np
from PIL import Image
box = [int(v) for v in sys.argv[2:6]] if len(sys.argv) >= 6 else [100, 300, 680, 1000]
a = np.asarray(Image.open(sys.argv[1]).convert("RGB")).astype(int)[box[1]:box[3], box[0]:box[2]]
m = (a[..., 0] - a[..., 2] > 45) & (a[..., 0] > 120)
def runs(row):
    r = []; i = 0; n = len(row)
    while i < n:
        if row[i]:
            j = i
            while j < n and row[j]: j += 1
            if j - i >= 8: r.append((i, j))
            i = j
        else: i += 1
    return r
R = [runs(m[y]) for y in range(m.shape[0])]
# the four fingers: the runs of the row where four stand side by side for the first time, followed up to their tips and down to their webs
y4 = next(y for y in range(len(R)) if len([r for r in R[y] if r[1] - r[0] >= 30]) >= 4) + 10
F = sorted(r for r in R[y4] if r[1] - r[0] >= 30)[:4]
def follow(run, y, step):
    c = (run[0] + run[1]) / 2; last = y
    while 0 <= y + step < len(R):
        y += step; hit = [r for r in R[y] if r[0] <= c <= r[1]]
        if not hit: break
        run = hit[0]; c = (run[0] + run[1]) / 2; last = y
    return last
tips = [follow(f, y4, -1) for f in F]; C = [(f[0] + f[1]) / 2 for f in F]
# a web: the first row down the picture on which two neighbours are one piece of skin
webs = [next(y for y in range(y4, len(R)) if any(r[0] <= C[i] and C[i + 1] <= r[1] for r in R[y])) for i in range(3)]
names = ["first from the left", "second", "third", "fourth"]
mid = int(np.argmin(tips)); wl = [webs[i] for i in (mid - 1, mid) if 0 <= i < 3]; web = float(np.mean(wl)); seen = web - tips[mid]
yp = int(round(web + 0.235 * seen)); palm = max(R[yp], key=lambda r: r[1] - r[0]); pw = palm[1] - palm[0]
print(f"longest finger ({names[mid]}): webs to tip {seen:.0f} px; palm's breadth {pw} px at row {yp}; finger over palm {seen / pw:.3f}")
for i, f in enumerate(F):
    wl = [webs[k] for k in (i - 1, i) if 0 <= k < 3]; w = float(np.mean(wl)); ln = w - tips[i]; ym = int(round(tips[i] + ln / 2)); c = (f[0] + f[1]) / 2
    br = [r for r in R[ym] if r[0] <= c <= r[1]]
    if br: print(f"  {names[i]}: webs to tip {ln:.0f} px, breadth half way {br[0][1] - br[0][0]} px, length over breadth {ln / (br[0][1] - br[0][0]):.2f}")
