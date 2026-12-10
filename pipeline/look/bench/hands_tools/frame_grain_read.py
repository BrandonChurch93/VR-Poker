# Is the copies' grain on the skin the skin's own, or the whole picture's? By tiles of the same size over the whole copy:
import sys as _s
DIV = float(_s.argv[1]) if len(_s.argv) > 1 else 60.0
# the grain (as before: the light over its own middle in a square a 60th of the hand's width, less 1; the spread by the middle
# absolute deviation) on tiles all skin (no line, away from the edge) against tiles with no skin at all, at the same light.
# Also in coded values (the picture's own 0 to 255), where an even grain laid after the tone curve would read alike at every light.
# A read of copies under /tmp, never committed, no picture made.
import numpy as np
from PIL import Image
from scipy import ndimage
AP = "/tmp/wp/leftcuff/ap/"
def lin(c): c = np.asarray(c) / 255.0; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def mad(v): return 1.2533 * np.mean(np.abs(v - np.median(v)))
def copy(name, pic, w, hands):
    a = np.asarray(Image.open(AP + pic).convert("RGB")).astype(float); L = lin(a); Y = 0.2126 * L[..., 0] + 0.7152 * L[..., 1] + 0.0722 * L[..., 2]; C = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]; ai = a.astype(int)
    skin = (ai[..., 0] > ai[..., 2] + 25) & (ai[..., 0] > ai[..., 1] + 10) & (ai[..., 1] > ai[..., 2]); skin_o = ndimage.binary_opening(skin, iterations=2)
    s60 = max(3, int(round(w / DIV)) | 1); s25 = max(5, int(round(w / 25)) | 1); res = Y / np.maximum(ndimage.median_filter(Y, size=s60), 1e-4) - 1; resc = C - ndimage.median_filter(C, size=s60)
    ref = ndimage.median_filter(Y, size=s25); dark = Y < 0.93 * ref; t = max(12, int(round(w / 14)))
    near_skin = ndimage.binary_dilation(skin, iterations=3); sk = []; ns = []
    for ty in range(0, Y.shape[0] - t + 1, t):
        for tx in range(0, Y.shape[1] - t + 1, t):
            sl = (slice(ty, ty + t), slice(tx, tx + t)); row = (Y[sl].mean(), mad(res[sl].ravel()), mad(resc[sl].ravel()), C[sl].mean(), dark[sl].mean(), tx, ty)
            if skin_o[sl].mean() >= 0.999 and any(b[0] <= tx and tx + t <= b[2] and b[1] <= ty and ty + t <= b[3] for b in hands): sk.append(row)
            elif not near_skin[sl].any(): ns.append(row)
    sk = np.array(sk); ns = np.array(ns); print(f"{name}: tile {t} px; {len(sk)} tiles all skin inside the hands' boxes, {len(ns)} tiles with no skin at all")
    top = np.percentile(sk[:, 0], 98)
    for lo, hi in ((0.4, 0.6), (0.6, 0.8), (0.8, 1.2)):
        m = (sk[:, 0] >= lo * top) & (sk[:, 0] < hi * top) & (sk[:, 4] < 0.02); n = (ns[:, 0] >= lo * top) & (ns[:, 0] < hi * top)
        if m.sum() < 3 or n.sum() < 3: print(f"   light {lo:.1f} to {hi:.1f} of the skin's brightest: skin {int(m.sum())} tiles, no skin {int(n.sum())} tiles: too few"); continue
        g = sk[m, 1]; h = ns[n, 1]; gc = sk[m, 2]; hc = ns[n, 2]
        print(f"   light {lo:.1f} to {hi:.1f} of the skin's brightest: skin with no dark line {int(m.sum())} tiles, grain middle {np.median(g):.4f} (least 10th {np.percentile(g, 10):.4f}), in coded values {np.median(gc):.2f} of 255 (least 10th {np.percentile(gc, 10):.2f}); no skin {int(n.sum())} tiles, grain middle {np.median(h):.4f}, least 10th {np.percentile(h, 10):.4f}, least 4th {np.percentile(h, 25):.4f}, in coded values middle {np.median(hc):.2f}, least 10th {np.percentile(hc, 10):.2f}, least 4th {np.percentile(hc, 25):.2f}; share of the no-skin tiles whose grain is under the skin's least 10th: {np.mean(h < np.percentile(g, 10)):.2f}")
    # the whole picture's smoothest tiles at any light: the frame's own floor
    for lo, hi in ((0.02, 0.1), (0.1, 0.3), (0.3, 0.6), (0.6, 1.01)):
        n = (ns[:, 0] >= lo) & (ns[:, 0] < hi)
        if n.sum() >= 10: print(f"   tiles with no skin, light {lo} to {hi} (of 1): {int(n.sum())}; grain least 10th {np.percentile(ns[n, 1], 10):.4f}, in coded values least 10th {np.percentile(ns[n, 2], 10):.2f}, least 100th {np.percentile(ns[n, 2], 1):.2f}")
    return sk, ns
copy("copy of H3", "H3.png", 360, [(100, 400, 660, 990)])
copy("copy of H4", "H4.png", 360, [(150, 500, 710, 940), (1740, 380, 2100, 900)])
copy("copy of H5", "H5.png", 400, [(1450, 1130, 2060, 1460)])
