# the skin's fine grain: how far a px's light stands from the middle light of the skin round it, at two sizes of "round it".
# A read, never committed.
import sys
import numpy as np
from PIL import Image
from scipy import ndimage
def lin(c): c = np.asarray(c) / 255.0; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def read(name, path, cx, cy, w, frac=0.10):
    r = int(round(frac * w)); pad = r + 30
    a = np.asarray(Image.open(path).convert("RGB").crop((cx - pad, cy - pad, cx + pad + 1, cy + pad + 1))).astype(float); L = lin(a); Y = 0.2126 * L[..., 0] + 0.7152 * L[..., 1] + 0.0722 * L[..., 2]
    yy, xx = np.mgrid[-pad:pad + 1, -pad:pad + 1]; disc = np.hypot(xx, yy) <= r
    skin = (a[..., 0] > a[..., 2] + 25) & (a[..., 0] > a[..., 1] + 10) & (a[..., 1] > a[..., 2])
    out = []
    for frac_s in (1 / 60, 1 / 20):
        s = max(3, int(round(w * frac_s)) | 1); res = Y / ndimage.median_filter(Y, size=s) - 1; v = res[disc]
        mad = 1.4826 * np.median(np.abs(v - np.median(v))); out.append((s, mad, np.percentile(np.abs(v), 90)))
    hsv = np.asarray(Image.fromarray(a.astype(np.uint8)).convert("HSV")).astype(float); sat = hsv[..., 1][disc] / 255
    print(f"{name}: disc of {r} px, skin share {skin[disc].mean():.2f}; grain against the middle of {out[0][0]} px round it: {out[0][1]:.4f} (9 in 10 px within {out[0][2]:.4f}); of {out[1][0]} px: {out[1][1]:.4f} (9 in 10 within {out[1][2]:.4f}); the disc's light, middle {np.median(Y[disc]):.3f}, its spread 10th to 90th {np.percentile(Y[disc], 10):.3f} to {np.percentile(Y[disc], 90):.3f}; saturation middle {np.median(sat):.2f}")
if __name__ == "__main__":
    AP = "/tmp/wp/leftcuff/ap/"; N = "/tmp/wp/nail/"
    read("H3 palm, the thumb's mound (400, 880)", AP + "H3.png", 400, 880, 360)
    read("H3 palm, under the fingers (300, 760)", AP + "H3.png", 300, 760, 360)
    read("H3 palm, the heel (290, 890)", AP + "H3.png", 290, 890, 360)
    for t in ("film", "rough"):
        read(f"ours {t} 1500, the palm (2150, 980)", N + f"before_{t}_1500.png", 2150, 980, 300)
        read(f"ours {t} 1500, the palm's heel (2190, 1040)", N + f"before_{t}_1500.png", 2190, 1040, 300)
        read(f"ours {t} 1500, the thumb's mound (2230, 950)", N + f"before_{t}_1500.png", 2230, 950, 300)
