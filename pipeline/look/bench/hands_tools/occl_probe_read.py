# the occlusion road's probe read: (GO1) to (GO3) and what is named beside. A read, never committed.
import sys, numpy as np
from PIL import Image
from scipy import ndimage
N = "/tmp/wp/nail/"; P = "/tmp/wp/grain/s_probe/"
def lin(c): c = np.asarray(c) / 255.0; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def Yof(path, box=None):
    im = Image.open(path).convert("RGB"); a = np.asarray(im.crop(box) if box else im).astype(float); L = lin(a); return 0.2126 * L[..., 0] + 0.7152 * L[..., 1] + 0.0722 * L[..., 2]
def disc_read(path, cx, cy, w, frac=0.10):
    r = int(round(frac * w)); pad = r + 30; Y = Yof(path, (cx - pad, cy - pad, cx + pad + 1, cy + pad + 1))
    yy, xx = np.mgrid[-pad:pad + 1, -pad:pad + 1]; disc = np.hypot(xx, yy) <= r; g = []
    for fs in (1 / 60, 1 / 20):
        s = max(3, int(round(w * fs)) | 1); v = (Y / ndimage.median_filter(Y, size=s) - 1)[disc]; g.append(1.4826 * np.median(np.abs(v - np.median(v))))
    return g[0], g[1], np.median(Y[disc])
D = {400: [("the back at rest (1105, 1030)", 1105, 1030, 220), ("the back at rest (1620, 1030)", 1620, 1030, 220)],
     1500: [("the fan's hand, the palm (2150, 980)", 2150, 980, 300), ("the fan's hand, the heel (2190, 1040)", 2190, 1040, 300), ("the fan's hand, the mound (2230, 950)", 2230, 950, 300)]}
name = sys.argv[1]; print(f"== the probe {name}, film")
for f in (400, 1500):
    for nm, x, y, w in D[f]:
        g60, g20, Y = disc_read(P + f"{name}_film_{f}.png", x, y, w); b60, b20, bY = disc_read(N + f"before_film_{f}.png", x, y, w); _, _, sY = disc_read(P + f"shade_film_{f}.png", x, y, w)
        print(f"  {f} {nm}: grain {g60:.4f} (stands {b60:.4f}) {'inside' if 0.010 <= g60 <= 0.030 else 'OUTSIDE'} 0.010 to 0.030; against a 20th {g20:.4f}, {g20 / max(g60, 1e-9):.2f} of it; middle light {Y:.4f} against {bY:.4f}: {(Y / bY - 1) * 100:+.2f} in 100; the occlusion picture's share there {(1 - sY / bY) / 0.2:.2f}")
for f in (400, 1500):
    a = np.asarray(Image.open(N + f"before_film_{f}.png").convert("RGB")).astype(int); b = np.asarray(Image.open(P + f"{name}_film_{f}.png").convert("RGB")).astype(int)
    clay = Yof(P + f"shade_film_{f}.png") < 0.985 * Yof(N + f"before_film_{f}.png"); near = ndimage.binary_dilation(clay, iterations=3); d = np.abs(a - b).max(-1); m = d > 8; off = m & ~near
    s = f"  (GO3) {f}: clay px {int(clay.sum())}; px differing at all {int((d > 0).sum())}, of them off the clay and 3 px round it {int(((d > 0) & ~near).sum())}; by more than 8: {int(m.sum())}; off the clay and 3 px round it: {int(off.sum())}"
    if off.any(): ys, xs = np.nonzero(off); s += f" (x {xs.min()} to {xs.max()}, y {ys.min()} to {ys.max()})"
    print(s)
for f, nm, box, w in ((400, "the two hands at rest", (900, 850, 1850, 1250), 220), (1500, "the fan's hand", (1900, 750, 2400, 1150), 300), (1500, "the hand at rest", (1000, 950, 1500, 1250), 220)):
    s = max(3, int(round(w / 60)) | 1); a = Yof(N + f"before_film_{f}.png", box); g = Yof(P + f"{name}_film_{f}.png", box); sh = Yof(P + f"shade_film_{f}.png", box)
    clay = ndimage.binary_erosion(sh < 0.985 * a, iterations=4); res = g / ndimage.median_filter(g, size=s) - 1; rows = []
    for ty in range(0, a.shape[0] - 15, 16):
        for tx in range(0, a.shape[1] - 15, 16):
            m = clay[ty:ty + 16, tx:tx + 16]
            if m.mean() < 0.95: continue
            v = res[ty:ty + 16, tx:tx + 16][m]; ya = a[ty:ty + 16, tx:tx + 16][m].mean(); rows.append((ya, 1.4826 * np.median(np.abs(v - np.median(v))), g[ty:ty + 16, tx:tx + 16][m].mean() / ya - 1))
    r = np.array(rows); top = r[:, 0].max(); out = []
    for lo, hi in ((0, 0.4), (0.4, 0.6), (0.6, 0.8), (0.8, 1.01)):
        m = (r[:, 0] >= lo * top) & (r[:, 0] < hi * top)
        if m.any(): out.append(f"lit {lo:.1f} to {hi:.1f}: {int(m.sum())} tiles, grain {np.median(r[m, 1]):.4f}, light {np.median(r[m, 2]) * 100:+.1f} in 100")
    print(f"  tiles, {f}, {nm} ({len(r)}): " + "; ".join(out) + f"; tiles inside 0.010 to 0.030: {int(((r[:, 1] >= 0.010) & (r[:, 1] <= 0.030)).sum())}, over 0.030: {int((r[:, 1] > 0.030).sum())}")
