"""line3_px.py <still.png> <x0> <y0> <x1> <y1> -- line 3 of the list (the stick's length outside the lips, as the seat sees it),
AS A COUNT OF PX IN A STILL I HOLD (lead's B5901 (5)(a)). NO BAR; no look is claimed. A read of a copy in /tmp, nothing written.
Recipe (the level 180 was chosen AFTER reading the px of ONE still, the placed film's seat rest: the stick's pale body there reads
Rec. 709 luma 186 to 215 and the skin beside it 158 to 170; said so, it is no bar): in the box, the px of luma 180 and more; their
largest group joined by sides or corners is taken as the stick's lit body outside the lips; its length is the distance between its
two farthest px middles plus 1 px; its slope is the angle of that line under the level. Printed too: the group's px count and box,
and how many px of 180 and more in the box lie outside the group."""
import sys, hashlib, math, numpy as np
from PIL import Image
p = sys.argv[1]; x0, y0, x1, y1 = map(int, sys.argv[2:6]); assert 'references/approved' not in p
raw = open(p, 'rb').read(); A = np.asarray(Image.open(p).convert('RGB')).astype(float); assert A.shape[:2] == (720, 1280)
L = 0.2126 * A[:, :, 0] + 0.7152 * A[:, :, 1] + 0.0722 * A[:, :, 2]; M = np.zeros(L.shape, bool); M[y0:y1 + 1, x0:x1 + 1] = L[y0:y1 + 1, x0:x1 + 1] >= 180
todo = set(zip(*np.nonzero(M))); groups = []
while todo:
    s = [todo.pop()]; g = []
    while s:
        y, x = s.pop(); g.append((y, x))
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                q = (y + dy, x + dx)
                if q in todo: todo.remove(q); s.append(q)
    groups.append(g)
groups.sort(key=len, reverse=True); print(p.split('/')[-2] + '/' + p.split('/')[-1], '| sha256', hashlib.sha256(raw).hexdigest()[:16], '| box x %d..%d y %d..%d' % (x0, x1, y0, y1))
if not groups: print('   no px of luma 180 and more in the box'); sys.exit(0)
g = np.array(groups[0]); d = ((g[:, None, :] - g[None, :, :]) ** 2).sum(2); i, j = np.unravel_index(d.argmax(), d.shape); a, b = g[i], g[j]
if a[1] > b[1]: a, b = b, a
print('   px of luma 180 and more in the box: %d in %d groups; the largest %d px, box x %d..%d y %d..%d; outside it %d px' % (int(M.sum()), len(groups), len(g), g[:, 1].min(), g[:, 1].max(), g[:, 0].min(), g[:, 0].max(), int(M.sum()) - len(g)))
print('   its farthest px: (%d, %d) and (%d, %d); length %.1f px; slope %.1f degrees under the level' % (a[1], a[0], b[1], b[0], math.sqrt(d.max()) + 1, math.degrees(math.atan2(b[0] - a[0], b[1] - a[1]))))
