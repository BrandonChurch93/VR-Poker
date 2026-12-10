# the earlier grain trial's film probe stills, read on the tiles that what stands gives (no draw): the probe's numbers, not the game's
import numpy as np
from PIL import Image
from scipy import ndimage
def lin(c): c = np.asarray(c) / 255.0; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def mad(v): return 1.2533 * np.mean(np.abs(v - np.median(v)))
def load(p):
    a = np.asarray(Image.open(p).convert("RGB")).astype(float); L = lin(a); return 0.2126 * L[..., 0] + 0.7152 * L[..., 1] + 0.0722 * L[..., 2], 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
import sys
NAME = sys.argv[1] if len(sys.argv) > 1 else "/tmp/wp/nail/grainfilm_film_{fr}.png"
for fr, w, boxes in (("400", 220, [(950, 880, 1350, 1160), (1400, 880, 1800, 1160)]), ("1500", 300, [(1950, 780, 2450, 1250)])):
    Yb, Cb = load(f"/tmp/wp/nail/before_film_{fr}.png"); Ys, _ = load(f"/tmp/wp/grain/s_probe/shade_film_{fr}.png"); Y, C = load(NAME.format(fr=fr))
    clay = ndimage.binary_opening(Ys < 0.985 * Yb, iterations=2); s25 = max(5, int(round(w / 25)) | 1); t = max(12, int(round(w / 14)))
    dark = Yb < 0.93 * ndimage.median_filter(Yb, size=s25); tiles = []
    for bx in boxes:
        for ty in range(bx[1], bx[3] - t + 1, t):
            for tx in range(bx[0], bx[2] - t + 1, t):
                sl = (slice(ty, ty + t), slice(tx, tx + t))
                if clay[sl].mean() >= 0.999 and dark[sl].mean() < 0.02: tiles.append(sl)
    lum = np.array([Yb[sl].mean() for sl in tiles]); top = np.percentile(lum, 98)
    for div in (60, 25, 20):
        s = max(3, int(round(w / div)) | 1); out = []
        for nm, YY, CC in (("stands", Yb, Cb), ("probe", Y, C)):
            rc = CC - ndimage.median_filter(CC, size=s); rr = YY / np.maximum(ndimage.median_filter(YY, size=s), 1e-4) - 1
            g = np.array([mad(rc[sl].ravel()) for sl in tiles]); gr = np.array([mad(rr[sl].ravel()) for sl in tiles])
            out.append(nm + ": " + "; ".join(f"{lo} to {hi}: {int(m.sum())} tiles, coded {np.median(g[m]):.2f}, of the light {np.median(gr[m]):.4f}" for lo, hi in ((0.6, 0.8), (0.8, 1.2)) for m in [(lum >= lo * top) & (lum < hi * top)]))
        print(f"frame {fr}, a {div}th: " + " | ".join(out))
    yb = np.array([Yb[sl].mean() for sl in tiles]); yp = np.array([Y[sl].mean() for sl in tiles]); print(f"frame {fr}: the tiles' light, probe over stands, middle {np.median(yp / yb):.4f}")
