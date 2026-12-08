# SCRATCH parts_first.py <plain still> <still of the head with each part painted its own colour> <box> <name> [<all-painted still>]: B2810 (4). Which part is met
# first along the seat's rays: the px the paint changed by over 40, each told by the nearest painted colour (px over its largest channel):
# upper teeth green, lower teeth blue, tongue magenta, gums yellow, hollow cyan. Counted over the whole box and over the middle of the opening
# (the middle half of the painted px' columns, between the lowest upper-tooth px and the highest lower-tooth px of each column where both exist).
import sys, numpy as np
from PIL import Image
x0, y0, x1, y1 = map(int, sys.argv[3].split(','))
cut = lambda p: np.asarray(Image.open(p).convert('RGB')).astype(float)[y0:y1, x0:x1]
a, p = cut(sys.argv[1]), cut(sys.argv[2]); ch = np.abs(p - a).max(2) > 40
ref = {'upper teeth': (0, 1, 0), 'lower teeth': (0, 0, 1), 'tongue': (1, 0, 1), 'gums': (1, 1, 0), 'hollow': (0, 1, 1)}; nm = list(ref); R = np.array([ref[k] for k in nm], float)
q = p / np.maximum(p.max(2, keepdims=True), 1); cl = np.argmin(((q[:, :, None, :] - R[None, None]) ** 2).sum(3), 2); cl[~ch] = -1
cols = np.nonzero(ch.any(0))[0]; c0, c1 = cols.min(), cols.max(); m0, m1 = int(c0 + 0.25 * (c1 - c0)), int(c0 + 0.75 * (c1 - c0)); mid = np.zeros_like(ch)
for x in range(m0, m1 + 1):
    u = np.nonzero(cl[:, x] == 0)[0]; l = np.nonzero(cl[:, x] == 1)[0]
    if len(u) and len(l) and l.min() > u.max() + 1: mid[u.max() + 1:l.min(), x] = True
lum = a @ np.array([0.299, 0.587, 0.114])
def say(mask, label):
    n = int(mask.sum()); print(f"  {label}: {n} px; " + ', '.join(f"{nm[i]} {int((mask & (cl == i)).sum())}" for i in range(5)) + f", not changed by the paint {int((mask & (cl == -1)).sum())}; px at 0,0,0 in the plain still {int((mask & (a.max(2) == 0)).sum())}, under lum 20 {int((mask & (lum < 20)).sum())}")
print(sys.argv[4] + f": painted px x {c0}-{c1}"); say(ch, 'all px the paint changed'); say(mid, f'the middle of the opening (x {m0}-{m1}, between the two rows of teeth)')
