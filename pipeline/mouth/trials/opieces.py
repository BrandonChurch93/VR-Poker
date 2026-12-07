#!/usr/bin/env python3
"""opieces.py <trace json> <first point of the piece> [out png] [plain or far still]: the opening of farcount.py (every px of the piece's picture that no front
of the skin covers, inside the head's filled outline, specks under 4 px out) split into its joined pieces: each piece's px and box, largest first. The
largest is the opening between the lips; any other piece is the mouth's inside seen where no skin stands before it (bar 4: through a lip, a cheek or the chin,
or past the head's outline). With a still named, a picture: the still with the pieces after the first painted magenta."""
import sys, json, numpy as np
from scipy import ndimage
T = json.load(open(sys.argv[1])); first = int(sys.argv[2]); N = 1080
xy = np.array(T['xy']).reshape(-1, 6); F = np.array(T['index']).reshape(-1, 3)
X, Y = xy[:, 0] - 0.5, xy[:, 1] - 0.5; a, b, c = F[:, 0], F[:, 1], F[:, 2]
area = (X[b] - X[a]) * (Y[c] - Y[a]) - (Y[b] - Y[a]) * (X[c] - X[a])
cov = np.zeros((N, N), bool); mouth = np.zeros((N, N), bool); skin = np.zeros((N, N), bool)
lo_x = np.floor(np.minimum(np.minimum(X[a], X[b]), X[c])); hi_x = np.ceil(np.maximum(np.maximum(X[a], X[b]), X[c]))
lo_y = np.floor(np.minimum(np.minimum(Y[a], Y[b]), Y[c])); hi_y = np.ceil(np.maximum(np.maximum(Y[a], Y[b]), Y[c]))
for t in np.nonzero((area != 0) & (hi_x >= 0) & (lo_x < N) & (hi_y >= 0) & (lo_y < N))[0]:
    ax, bx = int(max(lo_x[t], 0)), int(min(hi_x[t], N - 1)); ay, by = int(max(lo_y[t], 0)), int(min(hi_y[t], N - 1))
    gx, gy = np.meshgrid(np.arange(ax, bx + 1), np.arange(ay, by + 1))
    w0 = (X[b[t]] - gx) * (Y[c[t]] - gy) - (Y[b[t]] - gy) * (X[c[t]] - gx); w1 = (X[c[t]] - gx) * (Y[a[t]] - gy) - (Y[c[t]] - gy) * (X[a[t]] - gx); w2 = area[t] - w0 - w1
    sg = np.sign(area[t]); ins = (w0 * sg >= 0) & (w1 * sg >= 0) & (w2 * sg >= 0)
    if area[t] < 0: cov[ay:by + 1, ax:bx + 1] |= ins
    if area[t] < 0 and (F[t] < first).all(): skin[ay:by + 1, ax:bx + 1] |= ins
    if (F[t] >= first).any(): mouth[ay:by + 1, ax:bx + 1] |= ins
op = mouth & ~skin & ndimage.binary_fill_holes(cov); l, k = ndimage.label(op, structure=np.ones((3, 3)))
sz = np.bincount(l.ravel())[1:] if k else np.zeros(0, int); order = [i for i in np.argsort(-sz) if sz[i] >= 4]
out = []
for i in order:
    ys, xs = np.nonzero(l == i + 1); out.append({'px': int(sz[i]), 'box': [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]})
print(json.dumps({'trace': sys.argv[1].split('/')[-1], 'pieces': len(out), 'opening': out[0] if out else None, 'others': out[1:], 'othersPx': int(sum(o['px'] for o in out[1:]))}))
if len(sys.argv) > 4:
    from PIL import Image
    im = np.array(Image.open(sys.argv[4]).convert('RGB')); m = np.isin(l, [i + 1 for i in order[1:]]); im[m] = [255, 0, 255]; Image.fromarray(im).save(sys.argv[3])
