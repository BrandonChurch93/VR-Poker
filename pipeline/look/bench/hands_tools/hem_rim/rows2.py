# rows2.py: where the cloth lies in the rough sheet, and its rows round the hem (reads only)
import numpy as np
from PIL import Image
d = '/tmp/wp/b1/f/null_rough/'
C = np.asarray(Image.open(d + 'rough_sheet_colour.png').convert('RGB')).astype(float); N = np.asarray(Image.open(d + 'rough_sheet_normal.png').convert('RGB')).astype(float); O = np.asarray(Image.open(d + 'rough_sheet_orm.png').convert('RGB')).astype(float)
den = (C[..., 2] > C[..., 0] + 4)
ys, xs = np.nonzero(den); print('cloth-coloured texels', den.sum(), 'box x', xs.min(), xs.max(), 'y', ys.min(), ys.max())
cols = den.sum(0); rows = den.sum(1)
print('columns with over half cloth:', np.nonzero(cols > 0.5 * cols.max())[0][[0, -1]].tolist(), 'rows:', np.nonzero(rows > 0.5 * rows.max())[0][[0, -1]].tolist())
x0, x1 = np.nonzero(cols > 0.5 * cols.max())[0][[0, -1]]; y0, y1 = np.nonzero(rows > 0.5 * rows.max())[0][[0, -1]]
L = C @ [0.2126, 0.7152, 0.0722]; H = y1 - y0 + 1
for r in range(y0, y1 + 1):
    v = 1 - (r - y0 + 0.5) / H
    if 0.14 < v < 0.24: print('row %d v %.3f | luma med %.1f | colour %s | normal r %.0f g %.0f | orm r %.0f g %.0f' % (r, v, np.median(L[r, x0:x1]), np.median(C[r, x0:x1], axis=0).astype(int).tolist(), np.median(N[r, x0:x1, 0]), np.median(N[r, x0:x1, 1]), np.median(O[r, x0:x1, 0]), np.median(O[r, x0:x1, 1])))
