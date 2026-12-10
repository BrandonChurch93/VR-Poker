# the build's stills against what stands: the px that differ, on the clay and off it, and the discs of the earlier bars
import sys, numpy as np
from PIL import Image
from scipy import ndimage
N = "/tmp/wp/nail/"; NAME = sys.argv[1]
def lin(c): c = np.asarray(c) / 255.0; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def Yof(a): L = lin(a); return 0.2126 * L[..., 0] + 0.7152 * L[..., 1] + 0.0722 * L[..., 2]
def img(p): return np.asarray(Image.open(p).convert("RGB")).astype(float)
for f, w, discs in ((400, 220, ((1105, 1030), (1620, 1030))), (1500, 300, ((2150, 980), (2190, 1040), (2230, 950)))):
    a = img(N + f"before_film_{f}.png"); b = img(N + f"{NAME}_film_{f}.png"); s = img(f"/tmp/wp/grain/s_probe/shade_film_{f}.png")
    clay = Yof(s) < 0.985 * Yof(a); near = ndimage.binary_dilation(clay, iterations=3); d = np.abs(a - b).max(-1)
    off = (d > 8) & ~near; line = f"film {f}: clay px {int(clay.sum())}; px that differ at all {int((d > 0).sum())} (on the clay and 3 px round it {int(((d > 0) & near).sum())}, off it {int(((d > 0) & ~near).sum())}); by more than 8: {int((d > 8).sum())}, off the clay and 3 px round it {int(off.sum())}; the largest on the clay {int(d[near].max())}, off it {int(d[~near].max())}"
    if off.any(): ys, xs = np.nonzero(off); line += f" (off: x {xs.min()} to {xs.max()}, y {ys.min()} to {ys.max()})"
    print(line)
    Ya, Yb = Yof(a), Yof(b); print(f"film {f}: the clay's mean light, the build over what stands {Yb[clay].mean() / Ya[clay].mean():.4f}")
    r = int(round(0.10 * w)); yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
    for cx, cy in discs:
        m = np.hypot(xx - cx, yy - cy) <= r; out = []
        for p, Yp in ((a, Ya), (b, Yb)):
            h = np.asarray(Image.fromarray(p.astype(np.uint8)).convert("HSV")).astype(float); ang = h[..., 0][m] / 255 * 2 * np.pi
            out.append((np.median(Yp[m]), (h[..., 1][m] / 255).mean(), np.degrees(np.arctan2(np.sin(ang).mean(), np.cos(ang).mean())) % 360))
        print(f"   disc ({cx}, {cy}), {r} px: middle light {out[1][0] / out[0][0]:.4f} of what stands; saturation {out[0][1]:.4f} to {out[1][1]:.4f} ({out[1][1] - out[0][1]:+.4f}); hue {out[0][2]:.2f} to {out[1][2]:.2f} degrees ({out[1][2] - out[0][2]:+.2f})")
for t in ("rough",):
    for f in (400, 1500):
        a = img(N + f"before_{t}_{f}.png"); b = img(N + f"{NAME}_{t}_{f}.png"); d = np.abs(a - b).max(-1); print(f"{t} {f} (the null draw: the rough files are the same bytes): px that differ at all {int((d > 0).sum())}, the largest {int(d.max())}")
