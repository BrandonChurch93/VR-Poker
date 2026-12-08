# lipedge.py <png> <name>: the upper edge of his lower lip against his mouth's inside, column by column (scratch, /tmp).
# A px is "lip" when it is skin-coloured and light (r > 185, g > 128, r - b > 45, not pale as teeth: max - min > 60); the edge of a column is
# the first px, going down from the mouth's middle row, from which 3 px in a row are lip. Told: the edge's y by column over the opening,
# the whole-px jumps from column to column, and how many columns hold a blended px on the edge (the px over the edge stands between the
# inside's green 2 px over it and the lip's green 2 px under it, 0.2 to 0.8 of the way).
import sys, numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int); name = sys.argv[2]
r, g, b = a[..., 0], a[..., 1], a[..., 2]; mx = a.max(2); mn = a.min(2)
lip = (r > 185) & (g > 128) & (r - b > 45) & (mx - mn > 60)
dark = (mx < 90)
# the opening: columns that hold dark px (the hollow) under a moustache; the middle row = median y of the dark px
h, w = dark.shape; ys, xs = np.nonzero(dark & (np.arange(w)[None, :] > w * 0.1) & (np.arange(h)[:, None] > h * 0.3))
# keep the hollow: dark px with r > b + 8 (red-brown), not the collar's grey-black
hol = dark & (r - b > 8) & (r > 20); ys, xs = np.nonzero(hol)
ymid = int(np.median(ys)); x0, x1 = np.quantile(xs, [0.03, 0.97]).astype(int)
edge = {}
for x in range(x0, x1 + 1):
    col = np.nonzero(hol[:, x])[0]
    if len(col) == 0: continue
    y = max(ymid, col.min())
    while y + 3 < h and not (lip[y, x] and lip[y + 1, x] and lip[y + 2, x]): y += 1
    if y + 3 >= h: continue
    edge[x] = y
xs_ = sorted(edge)
# the mouth's own run: the first unbroken run of columns whose edge stands under the middle row
run = []; 
for x in xs_:
    if edge[x] > ymid and (not run or x == run[-1] + 1): run.append(x)
    elif run and len(run) > 20: break
    elif edge[x] <= ymid: run = []
xs_ = run; ys_ = [edge[x] for x in xs_]
j = [abs(ys_[i + 1] - ys_[i]) for i in range(len(xs_) - 1) if xs_[i + 1] == xs_[i] + 1]
bl = 0
for x in xs_:
    y = edge[x]; gin = g[y - 3, x]; glip = g[min(h - 1, y + 2), x]
    if glip - gin < 30: continue
    t = (g[y - 1, x] - gin) / (glip - gin)
    if 0.2 < t < 0.8: bl += 1
print('%s: the lip\'s edge under the opening, x %d to %d (%d columns), middle row y %d; edge y by column: %s' % (name, xs_[0], xs_[-1], len(xs_), ymid, ' '.join(str(v) for v in ys_)))
print('%s: jumps from column to column: 0 px %d, 1 px %d, 2 px %d, 3 px or more %d (largest %d); columns with a blended px over the edge: %d of %d' % (name, j.count(0), j.count(1), j.count(2), sum(1 for v in j if v >= 3), max(j), bl, len(xs_)))
