# frw_banks.py TIER: on the colour pictures alone (no still): by picture row y, the median along x of the luma at depth 0.65 over the null's,
# and of the null's red less blue (the thread). Says whether the dark lies evenly about the thread's own middle in the picture.
import sys, numpy as np
from PIL import Image
t = sys.argv[1]; L = np.array([0.2126, 0.7152, 0.0722])
a = np.asarray(Image.open('tc/%s_f000/denim_color.png' % t).convert('RGB')).astype(float)
b = np.asarray(Image.open('tc/%s_f065/denim_color.png' % t).convert('RGB')).astype(float)
d = np.abs(a - b).sum(2) > 0; ys = np.where(d.any(1))[0]; xs = np.where(d.any(0))[0]
print('%s: picture %d x %d; texels that differ in rows %d..%d, columns %d..%d' % (t, a.shape[1], a.shape[0], ys[0], ys[-1], xs[0], xs[-1]))
la, lb = a @ L, b @ L; rb = a[..., 0] - a[..., 2]; cols = d.any(0)
q = np.array([np.mean(lb[y, cols] / np.maximum(la[y, cols], 1)) for y in range(ys[0], ys[-1] + 1)])
th = np.array([np.quantile(rb[y, cols], 0.90) for y in range(ys[0], ys[-1] + 1)])
# runs of rows where the mean ratio is under 0.97: each is one furrow
run = q < 0.97; i = 0; n = 0
while i < len(q):
    if run[i]:
        j = i
        while j < len(q) and run[j]: j += 1
        yy = np.arange(i, j); w = 1 - q[i:j]; mid = (yy * w).sum() / w.sum(); lo = i + int(np.argmin(q[i:j]))
        k0, k1 = max(0, i - 2), min(len(q), j + 2); tw = np.clip(th[k0:k1] - np.median(th), 0, None); tmid = (np.arange(k0, k1) * tw).sum() / max(tw.sum(), 1e-9)
        n += 1; print(' furrow %d: rows %d..%d (%d texels wide); lowest mean ratio %.3f at row %d; the dark\'s weighted middle %.2f; the thread\'s (red less blue, top tenth by row) %.2f; apart %.2f texels'
              % (n, ys[0] + i, ys[0] + j - 1, j - i, q[lo], ys[0] + lo, ys[0] + mid, ys[0] + tmid, mid - tmid))
        i = j
    else: i += 1
