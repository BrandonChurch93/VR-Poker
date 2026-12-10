#!/usr/bin/env python3
# copyratio.py: for B5499 (3)'s row: the copy's OWN tongue ratios, read on the copy alone (a copy of F2 held in /dev/shm, the cut 1720,536..1885,602 of
# gap5.py); no still of ours is opened. The tongue's px = the px of the opening (under a column's lowest upper-row px and over its highest lower-row px,
# on every column the lower row stands on; rows found as gap5.py finds them, S 0.32) that are tongue by reader m2's rule (Lum 50 to 125, R over G 1.55 to 2.60).
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
A = np.asarray(Image.open("/dev/shm/mi/apcopy/F2.png").convert("RGB").crop((1720, 536, 1885, 602))).astype(float); r, g, b = A[..., 0], A[..., 1], A[..., 2]; L = 0.2126 * r + 0.7152 * g + 0.0722 * b
mx = A.max(2); mn = A.min(2); num = (mx - mn) / np.maximum(mx, 1); T = (g / np.maximum(r, 1) >= 0.76) & (num < 0.32) & (L >= 80)
lab, n = ndi.label(T); sz = np.array(ndi.sum(T, lab, range(1, n + 1)))
for k in set(lab[0]) | set(lab[-1]) | set(lab[:, 0]) | set(lab[:, -1]):
    if k: sz[k - 1] = 0
up = 1 + int(np.argmax(sz)); U = lab == up; uy, ux = np.where(U); umid = float(np.median(uy)); best = None
for k in range(1, n + 1):
    if k == up or sz[k - 1] == 0: continue
    yy, xx = np.where(lab == k)
    if yy.min() > umid and (best is None or sz[k - 1] > sz[best - 1]): best = k
Lw = lab == best; ly, lx = np.where(Lw); op = np.zeros(T.shape, bool)
for x in sorted(set(lx)):
    if U[:, x].any(): y0 = np.where(U[:, x])[0].max() + 1; y1 = np.where(Lw[:, x])[0].min(); op[y0:y1, x] = True
tong = op & (L >= 50) & (L <= 125) & (r / np.maximum(g, 1) >= 1.55) & (r / np.maximum(g, 1) <= 2.60)
print(f"the copy's cut 165 x 66 px: upper row {int(U.sum())} px (x {ux.min()}..{ux.max()}), lower row {int(Lw.sum())} px (x {lx.min()}..{lx.max()}); the opening on the lower row's columns {int(op.sum())} px; tongue by m2's rule in it {int(tong.sum())} px ({tong.sum() / max(op.sum(), 1):.3f})")
if tong.any():
    q = lambda v: f"middle {np.median(v):.3f}, quarter points {np.percentile(v, 25):.3f} and {np.percentile(v, 75):.3f}"
    print(f"   the copy's tongue: middle colour ({', '.join(str(int(v)) for v in np.median(A[tong], 0))}); R over G {q(r[tong] / g[tong])}; (greatest - least) / greatest {q(num[tong])}, share under 0.25: {(num[tong] < 0.25).mean():.3f}; luma {q(L[tong])}; the upper row's luma middle {np.median(L[U]):.1f}; the tongue's middle luma over the upper row's {np.median(L[tong]) / np.median(L[U]):.3f}")
