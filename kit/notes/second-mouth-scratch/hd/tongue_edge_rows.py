# tongue_edge_rows.py <still> <painted still> <unpainted still of the painted head> <box> <name> [min step]: the side-edge profiles of tongue_edge.py
# one by one where the largest one-px step is over [min step] (default 40): the px row in the cell, the side, where along the profile the step
# stands (px from the field's end, minus inside, plus outside), the two px lums at the step, and the inside and outside levels. And, ka7's way of
# reading the tongue's TOP edge: in the middle 21 columns of the field, the lum profile down each column from 14 px over the field's top px to
# 10 px inside it; the largest one-px step, median and greatest over the columns. Scratch.
import sys, numpy as np
from PIL import Image
x0, y0, x1, y1 = map(int, sys.argv[4].split(',')); mn = float(sys.argv[6]) if len(sys.argv) > 6 else 40.0
W = np.array([0.2126, 0.7152, 0.0722])
rgb = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)[y0:y1, x0:x1]; a = rgb @ W
g = np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(float)[y0:y1, x0:x1]; b = np.asarray(Image.open(sys.argv[3]).convert('RGB')).astype(float)[y0:y1, x0:x1]
m = np.abs(g - b).max(2) > 40
ys, xs = np.nonzero(m); print('%s: field rows %d-%d, columns %d-%d' % (sys.argv[5], ys.min(), ys.max(), xs.min(), xs.max()))
hard = []
for y in range(m.shape[0]):
    cx = np.nonzero(m[y])[0]
    if len(cx) < 20: continue
    for end, sgn, side in ((cx.min(), -1, 'left'), (cx.max(), 1, 'right')):
        cols = end - sgn * 14 + sgn * np.arange(25)
        if cols.min() < 0 or cols.max() >= m.shape[1]: continue
        p = a[y, cols]; inside = np.median(p[:6]); outside = np.median(p[20:])
        if inside - outside < 15: continue
        d = np.abs(np.diff(p)); k = int(d.argmax())
        if d[k] > mn: hard.append((y, side, k - 14, p[k], p[k + 1], inside, outside, tuple(int(v) for v in rgb[y, cols[min(k + 1, 24)]])))
for h in hard: print('   row %3d %-5s step at %+d px from the end: lum %3.0f to %3.0f; inside %3.0f, outside %3.0f; the px after the step RGB %s' % h)
if not hard: print('   no side profile with a step over %.0f' % mn)
mid = int((xs.min() + xs.max()) // 2); st = []
for x in range(mid - 10, mid + 11):
    cy = np.nonzero(m[:, x])[0]
    if len(cy) < 6: continue
    top = cy.min(); rows = np.arange(top - 14, top + 11)
    if rows.min() < 0: continue
    p = a[rows, x]; d = np.abs(np.diff(p)); st.append((d.max(), int(d.argmax()) - 14, p[:6].mean(), p[-6:].mean()))
st = np.array(st)
print('   TOP edge, middle 21 columns: largest one-px step median %.0f, greatest %.0f, standing %+.0f px from the field\'s top (median); lum 9 to 14 px over the top %.0f, 5 to 10 px inside %.0f' % (np.median(st[:, 0]), st[:, 0].max(), np.median(st[:, 1]), np.median(st[:, 2]), np.median(st[:, 3])))
