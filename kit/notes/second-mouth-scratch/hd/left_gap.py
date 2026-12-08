# left_gap.py <still> <painted still> <unpainted still of the painted head> <box> <name>: the dark between the tongue's lit part and what stands at
# its left (lip or lower teeth), B2677 (3) "meets ... the left lip corner with no black sliver between". Field = px the paint changed by over 40.
# In each px row of the field's lower half: from the field's middle column leftward, the first px with lum under 45 ends the lit part; the run of
# px under 45 from there until a px at 45 or over is the gap. Told: rows with a gap, its median and greatest width, and the same at the right.
import sys, numpy as np
from PIL import Image
x0, y0, x1, y1 = map(int, sys.argv[4].split(',')); W = np.array([0.2126, 0.7152, 0.0722])
cut = lambda p: np.asarray(Image.open(p).convert('RGB')).astype(float)[y0:y1, x0:x1]
a = cut(sys.argv[1]) @ W; m = np.abs(cut(sys.argv[2]) - cut(sys.argv[3])).max(2) > 40
ys, xs = np.nonzero(m); cx = int(round(np.median(xs))); t, f = ys.min(), ys.max(); out = {}
for nm, d in (('left', -1), ('right', 1)):
    g = []
    for y in range((t + f) // 2, f + 1):
        x = cx
        while 0 < x < a.shape[1] - 1 and a[y, x] >= 45: x += d
        n = 0
        while 0 < x < a.shape[1] - 1 and a[y, x] < 45: x += d; n += 1
        g.append(n)
    out[nm] = g
print('%s: rows %d-%d; left gap px by row: %s (median %d, greatest %d); right: %s (median %d, greatest %d)' % (sys.argv[5], (t + f) // 2, f, ' '.join(map(str, out['left'])), np.median(out['left']), max(out['left']), ' '.join(map(str, out['right'])), np.median(out['right']), max(out['right'])))
