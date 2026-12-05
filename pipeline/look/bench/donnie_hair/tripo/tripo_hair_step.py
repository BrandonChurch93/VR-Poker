"""The mean step of luma inside the hair of the stills of tripo_hair_views.py (front, side, back).

    python3 tripo_hair_step.py <views folder> his film rough

Luma 0.2126 R + 0.7152 G + 0.0722 B; the hair is every pixel over 25 (summed over the channels) from the corner's ground, taken in 3 px;
the reading is the mean of |difference| between neighbours across and down, both inside the hair.
"""
import sys, numpy as np; from PIL import Image; from scipy import ndimage
def step(p):
    a = np.array(Image.open(p).convert("RGB")).astype(np.float64); bg = a[0, 0]; m = np.abs(a - bg).sum(2) > 25; m = ndimage.binary_erosion(m, iterations=3)
    L = a @ [0.2126, 0.7152, 0.0722]; dx = np.abs(np.diff(L, axis=1)); dy = np.abs(np.diff(L, axis=0)); mx = m[:, 1:] & m[:, :-1]; my = m[1:] & m[:-1]
    return round(float((dx[mx].sum() + dy[my].sum()) / (mx.sum() + my.sum())), 3)
d = sys.argv[1]
for k in sys.argv[2:]: print(k, [step("%s/%s.%s.png" % (d, k, v)) for v in ("front", "side", "back")])
