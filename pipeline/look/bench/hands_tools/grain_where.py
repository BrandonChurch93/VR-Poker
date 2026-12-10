# the grain of the film probe and the occlusion picture's share of the light, by tiles that are the hands' clay all through
# (the clay found by the page itself: px the dimmed occlusion picture darkens). A read, never committed.
import numpy as np
from PIL import Image
from scipy import ndimage
N = "/tmp/wp/nail/"
def lin(c): c = np.asarray(c) / 255.0; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def Y(path, box): a = np.asarray(Image.open(path).convert("RGB").crop(box)).astype(float); L = lin(a); return 0.2126 * L[..., 0] + 0.7152 * L[..., 1] + 0.0722 * L[..., 2]
for f, nm, box, w in ((400, "the two hands at rest", (900, 850, 1850, 1250), 220), (1500, "the fan's hand", (1900, 750, 2400, 1150), 300), (1500, "the hand at rest", (1000, 950, 1500, 1250), 220)):
    s = max(3, int(round(w / 60)) | 1); a = Y(N + f"before_film_{f}.png", box); g = Y(N + f"grainfilm_film_{f}.png", box); sh = Y(f"/tmp/wp/grain/s_probe/shade_film_{f}.png", box)
    clay = ndimage.binary_erosion(sh < 0.985 * a, iterations=4); res = g / ndimage.median_filter(g, size=s) - 1; res0 = a / ndimage.median_filter(a, size=s) - 1; rows = []
    for ty in range(0, a.shape[0] - 15, 16):
        for tx in range(0, a.shape[1] - 15, 16):
            m = clay[ty:ty + 16, tx:tx + 16]
            if m.mean() < 0.95: continue
            v = res[ty:ty + 16, tx:tx + 16][m]; v0 = res0[ty:ty + 16, tx:tx + 16][m]; ya = a[ty:ty + 16, tx:tx + 16][m].mean()
            rows.append((ya, 1.4826 * np.median(np.abs(v - np.median(v))), 1.4826 * np.median(np.abs(v0 - np.median(v0))), (1 - sh[ty:ty + 16, tx:tx + 16][m].mean() / ya) / 0.2))
    r = np.array(rows); top = r[:, 0].max(); print(f"frame {f}, {nm}: clay px {int(clay.sum())}, tiles {len(r)}, the brightest tile's light {top:.3f}, the least {r[:, 0].min():.3f}")
    for lo, hi in ((0, 0.4), (0.4, 0.6), (0.6, 0.8), (0.8, 1.01)):
        m = (r[:, 0] >= lo * top) & (r[:, 0] < hi * top)
        if m.any(): print(f"   lit {lo:.1f} to {hi:.1f} of the brightest: {int(m.sum())} tiles; the probe's grain, middle {np.median(r[m, 1]):.4f} (a 4th under {np.percentile(r[m, 1], 25):.4f}, a 4th over {np.percentile(r[m, 1], 75):.4f}); as it stands {np.median(r[m, 2]):.4f}; the occlusion picture's share of the light, middle {np.median(r[m, 3]):.3f} (least {r[m, 3].min():.3f}, most {r[m, 3].max():.3f})")
    c = np.corrcoef(r[:, 0], r[:, 1])[0, 1]; print(f"   tiles at 0.010 or more: {int((r[:, 1] >= 0.010).sum())} (stands {int((r[:, 2] >= 0.010).sum())}); the grain against the tile's light, likeness {c:.2f}")
