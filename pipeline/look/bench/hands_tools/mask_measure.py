#!/usr/bin/env python3
"""
Measures a run_views frame with its --mask 2 picture (the same view with each hand flat-coloured: the left skin and
nails magenta, the right yellow, all else of a hand's file cyan; the rough tier's hand is one mesh, so all of it is
cyan). A hand's pixels are those that differ between the two pictures.

  python3 pipeline/look/bench/hands_tools/mask_measure.py <frame.png> <frame.mask.png>
"""
import sys, json
import numpy as np
from PIL import Image
frame, mask = sys.argv[1], sys.argv[2]
f = np.asarray(Image.open(frame).convert("RGB")).astype(int)
m = np.asarray(Image.open(mask).convert("RGB")).astype(int)
H, W = m.shape[:2]
changed = np.abs(f - m).sum(axis=2) > 30
R, G, B = m[..., 0], m[..., 1], m[..., 2]
# the mask's three flat colours as the tier's own tone curve leaves them: by which channel is the low one
out = {"frame": [W, H]}
parts = {"left skin": changed & (G < R - 60) & (G < B - 60), "right skin": changed & (B < R - 60) & (B < G - 60), "cloth and watch": changed & (R < G - 30) & (R < B - 30)}
for name, s in parts.items():
    n = int(s.sum())
    if n == 0:
        out[name] = None; continue
    ys, xs = np.nonzero(s)
    px = f[s]
    lum = 0.2126 * px[:, 0] + 0.7152 * px[:, 1] + 0.0722 * px[:, 2]
    # principal axis
    c = np.cov(np.vstack([xs, -ys]))
    w, v = np.linalg.eigh(c)
    ax = v[:, 1]
    ang = float(np.degrees(np.arctan2(ax[1], ax[0])))
    ang = ang if -90 <= ang <= 90 else ang - 180 * np.sign(ang)
    long = float(4 * np.sqrt(w[1])); 
    out[name] = {"pixels": n, "share of frame": round(n / (W * H), 4), "box": [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())],
                 "centre of box / frame": [round((xs.min() + xs.max()) / 2 / W, 3), round((ys.min() + ys.max()) / 2 / H, 3)],
                 "mean place / frame": [round(float(xs.mean()) / W, 3), round(float(ys.mean()) / H, 3)],
                 "long axis degrees above level": round(ang, 1), "length along it / frame width": round(long / W, 3),
                 "median rgb": [int(np.median(px[:, i])) for i in range(3)], "median brightness": round(float(np.median(lum)), 1)}
# the cloth split left and right of the frame's middle
s = parts["cloth and watch"]
for side, half in (("left half cloth", slice(0, W // 2)), ("right half cloth", slice(W // 2, W))):
    hs = np.zeros_like(s); hs[:, half] = s[:, half]
    if hs.sum() < 50: out[side] = None; continue
    ys, xs = np.nonzero(hs); c = np.cov(np.vstack([xs, -ys])); w, v = np.linalg.eigh(c); ax = v[:, 1]
    ang = float(np.degrees(np.arctan2(ax[1], ax[0]))); ang = ang if -90 <= ang <= 90 else ang - 180 * np.sign(ang)
    px = f[hs]
    out[side] = {"pixels": int(hs.sum()), "long axis degrees above level": round(ang, 1), "median rgb": [int(np.median(px[:, i])) for i in range(3)], "touches frame edge": {"left": bool(hs[:, 0].any()), "right": bool(hs[:, -1].any()), "bottom": bool(hs[-1, :].any())}}
if out.get("left skin") and out.get("right skin"):
    out["left over right, median brightness"] = round(out["left skin"]["median brightness"] / out["right skin"]["median brightness"], 3)
print(json.dumps(out, indent=1))
