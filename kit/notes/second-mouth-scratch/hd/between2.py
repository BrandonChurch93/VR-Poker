# between2.py <picture> <x0,y0,x1,y1> <name>: between his two rows of teeth (scratch). In the columns of the middle third of the opening
# (the largest joined field of px under lum 60 near the cell's middle), teeth are px of lum over 140 whose channels stand within 75 of one
# another; the upper row is the lowest tooth px over the field's first dark px, the lower row the first run of 2 tooth px under the field's
# middle. The px between them are told in two kinds: dark (lum under 60) and light (the rest). Columns with no lower row are left out.
import sys, numpy as np
from PIL import Image
from scipy.ndimage import label
im = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float); x0, y0, x1, y1 = map(int, sys.argv[2].split(',')); c = im[y0:y1, x0:x1]
W = np.array([0.2126, 0.7152, 0.0722]); lum = c @ W; H, Wd = lum.shape
lab, n = label(lum < 60); sizes = np.bincount(lab.ravel()); sizes[0] = 0; cand = np.argsort(sizes)[-3:]
best = min((k for k in cand if sizes[k] > 200), key=lambda k: abs(np.nonzero(lab == k)[1].mean() - Wd / 2) + abs(np.nonzero(lab == k)[0].mean() - H * 0.45))
f = lab == best; cols = np.nonzero(f.any(0))[0]; a, b = cols.min(), cols.max(); third = (b - a) / 3
tooth = (lum > 140) & (c.max(2) - c.min(2) < 75)
dark = []; light = []; used = 0; nd = []; nl = []
for x in range(int(a + third), int(b - third) + 1):
    ys = np.nonzero(f[:, x])[0]
    if len(ys) == 0: continue
    top = ys.min(); mid = (ys.min() + ys.max()) // 2
    y = mid
    while y + 1 < H and not (tooth[y, x] and tooth[y + 1, x]): y += 1
    if y + 1 >= H or y - top > 90: continue
    low = y; used += 1; seg = np.arange(top, low)
    seg = seg[~tooth[seg, x]]
    d = seg[lum[seg, x] < 60]; l = seg[lum[seg, x] >= 60]
    dark += [c[v, x] for v in d]; light += [c[v, x] for v in l]; nd.append(len(d)); nl.append(len(l))
def tell(p):
    if not len(p): return 'none'
    p = np.array(p); m = np.median(p, 0); return 'RGB %3d %3d %3d, lum %5.1f, r/g %.2f' % (m[0], m[1], m[2], m @ W, m[0] / max(1, m[1]))
print('%s: %d columns with both rows; dark between the rows: %s px rows (median), %s | light between the rows: %s px rows (median), %s' % (sys.argv[3], used, int(np.median(nd)) if nd else 0, tell(dark), int(np.median(nl)) if nl else 0, tell(light)))
