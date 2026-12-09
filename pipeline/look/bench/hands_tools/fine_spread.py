"""The weave's fine part on the lower half of the left sleeve, as drawn.

usage: fine_spread.py <still.png | H5@WxH> ...
  H5@WxH reads /tmp/appr/H5.png (a copy of the approved picture, never the file itself) brought to WxH by Lanczos.
prints per picture: sd of (Lum - Lum blurred by a Gaussian of 2 px) of 255, the mean step of Lum between
neighbours along a row, the sleeve's mean Lum, and the sd over the mean Lum (the light taken out).
The sleeve's mask is the one checker_count.py uses.
"""
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter


def mask(a):
    h, w = a.shape[:2]
    blue = (a[..., 2] > a[..., 0] * 1.25) & (a[..., 2] > a[..., 1] * 1.05) & (a[..., 2] > 40)
    blue[:, w // 2:] = False
    ys = np.nonzero(blue)[0]
    mid = np.sort(ys)[len(ys) // 2]
    return blue & (np.indices(blue.shape)[0] >= mid)


def read(a):
    low = mask(a)
    lum = a @ [0.2126, 0.7152, 0.0722]
    fine = (lum - gaussian_filter(lum, 2))[low].std()
    step = np.abs(lum[:, 1:] - lum[:, :-1])[low[:, 1:] & low[:, :-1]].mean()
    mean = lum[low].mean()
    return fine, step, mean, fine / mean


for p in sys.argv[1:]:
    if "@" in p and not p.endswith(".png"):
        name, size = p.split("@")
        w, h = map(int, size.split("x"))
        im = Image.open(f"/tmp/appr/{name}.png").convert("RGB")
        if im.size != (w, h):
            im = im.resize((w, h), Image.LANCZOS)
    else:
        im = Image.open(p).convert("RGB")
    fine, step, mean, rel = read(np.asarray(im).astype(float))
    print(f"{p.split('/')[-1]} fine sd {fine:.2f} step {step:.2f} mean Lum {mean:.2f} sd over mean {rel:.3f}")
