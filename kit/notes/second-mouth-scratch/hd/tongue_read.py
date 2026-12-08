# tongue_read.py <png> <box> <name>: the tongue's own body in a picture (scratch). In each column of the cell: the lower row is the first run of
# 2 tooth px (lum over 140, channels within 75 of one another) under the middle of the dark field (largest joined field under lum 60 near the
# cell's middle); the tongue's run is the px straight over that row that are neither tooth nor dark, up to the first dark px. Runs of under 6 px
# or over 30 px, runs that do not end at a dark px and runs over a tooth run of more than 25 px (skin, not a row) are left out; the first 2 and last 2 px of each run (blends with the row and the hollow) are dropped.
import sys, numpy as np
from PIL import Image
from scipy.ndimage import label
im = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float); x0, y0, x1, y1 = map(int, sys.argv[2].split(',')); c = im[y0:y1, x0:x1]
W = np.array([0.2126, 0.7152, 0.0722]); lum = c @ W; H, Wd = lum.shape
lab, n = label(lum < 60); sizes = np.bincount(lab.ravel()); sizes[0] = 0; cand = np.argsort(sizes)[-3:]
best = min((k for k in cand if sizes[k] > 200), key=lambda k: abs(np.nonzero(lab == k)[1].mean() - Wd / 2) + abs(np.nonzero(lab == k)[0].mean() - H * 0.45))
f = lab == best; tooth = (lum > 140) & (c.max(2) - c.min(2) < 75); px = []; lens = []; colsU = []
for x in np.nonzero(f.any(0))[0]:
    ys = np.nonzero(f[:, x])[0]; y = (ys.min() + ys.max()) // 2
    while y + 1 < H and not (tooth[y, x] and tooth[y + 1, x]): y += 1
    if y + 1 >= H: continue
    t = y - 1
    while t > 0 and not tooth[t, x] and lum[t, x] >= 60: t -= 1
    if not f[t, x] or y - 1 - t < 6 or y - 1 - t > 30: continue
    e = y
    while e + 1 < H and tooth[e + 1, x]: e += 1
    if e - y + 1 > 25: continue
    seg = np.arange(t + 3, y - 2); px += [c[v, x] for v in seg]; lens.append(y - 1 - t); colsU.append(x)
if not px: print(sys.argv[3], ': no tongue run'); sys.exit()
p = np.array(px); m = np.median(p, 0)
print('%s: tongue in %d columns (%d-%d), run %d px rows (median), %d px read; RGB %3d %3d %3d, lum %5.1f, r/g %.2f, r/b %.2f' % (sys.argv[3], len(colsU), min(colsU), max(colsU), int(np.median(lens)), len(p), m[0], m[1], m[2], m @ W, m[0] / m[1], m[0] / m[2]))
