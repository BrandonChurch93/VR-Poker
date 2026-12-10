# ours, by the same tiles, on stills made earlier of what stands (no new draw): the grain in coded values on the backs at rest and the fan's hand
import sys as _s
DIV = float(_s.argv[1]) if len(_s.argv) > 1 else 60.0
import numpy as np
from PIL import Image
from scipy import ndimage
def lin(c): c = np.asarray(c) / 255.0; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def mad(v): return 1.2533 * np.mean(np.abs(v - np.median(v)))
def ours(name, path, shade, w, boxes):
    a = np.asarray(Image.open(path).convert("RGB")).astype(float); L = lin(a); Y = 0.2126 * L[..., 0] + 0.7152 * L[..., 1] + 0.0722 * L[..., 2]; C = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
    b = np.asarray(Image.open("/tmp/wp/nail/before_film_" + shade + ".png").convert("RGB")).astype(float); Lb = lin(b); Yb = 0.2126 * Lb[..., 0] + 0.7152 * Lb[..., 1] + 0.0722 * Lb[..., 2]
    s = np.asarray(Image.open("/tmp/wp/grain/s_probe/shade_film_" + shade + ".png").convert("RGB")).astype(float); Ls = lin(s); Ys = 0.2126 * Ls[..., 0] + 0.7152 * Ls[..., 1] + 0.0722 * Ls[..., 2]
    clay = ndimage.binary_opening(Ys < 0.985 * Yb, iterations=2); s60 = max(3, int(round(w / DIV)) | 1); s25 = max(5, int(round(w / 25)) | 1); t = max(12, int(round(w / 14)))
    res = Y / np.maximum(ndimage.median_filter(Y, size=s60), 1e-4) - 1; resc = C - ndimage.median_filter(C, size=s60); dark = Y < 0.93 * ndimage.median_filter(Y, size=s25); rows = []
    for bx in boxes:
        for ty in range(bx[1], bx[3] - t + 1, t):
            for tx in range(bx[0], bx[2] - t + 1, t):
                sl = (slice(ty, ty + t), slice(tx, tx + t))
                if clay[sl].mean() >= 0.999 and dark[sl].mean() < 0.02: rows.append((Y[sl].mean(), mad(res[sl].ravel()), mad(resc[sl].ravel())))
    r = np.array(rows); top = np.percentile(r[:, 0], 98); out = []
    for lo, hi in ((0.4, 0.6), (0.6, 0.8), (0.8, 1.2)):
        m = (r[:, 0] >= lo * top) & (r[:, 0] < hi * top)
        out.append(f"{lo:.1f} to {hi:.1f}: {int(m.sum())} tiles" + (f", {np.median(r[m, 1]):.4f}, coded {np.median(r[m, 2]):.2f}" if m.sum() >= 3 else ""))
    print(f"{name}: tile {t} px, {len(r)} tiles all clay with no dark line; " + "; ".join(out))
import sys
for tier in ("film", "rough"):
    ours(f"ours {tier}, frame 400, the two hands at rest", f"/tmp/wp/nail/before_{tier}_400.png", "400", 220, [(950, 880, 1350, 1160), (1400, 880, 1800, 1160)])
    ours(f"ours {tier}, frame 1500, the fan's hand", f"/tmp/wp/nail/before_{tier}_1500.png", "1500", 300, [(1950, 780, 2450, 1250)])
