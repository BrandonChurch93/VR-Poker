#!/usr/bin/env python3
"""pic_ray.py: a PAINTING OF THE LAY in ray42.npz, NOT a still: VT102f at the laugh's peak from E0, the one-sided rule off, the lay's box x 300..980,
y 130..719 at 1 px a px (kinds: each px takes the top-left of its 16 cells, nearest, no filter). Two tiles, an 8 px gap. Left: every px with a THROUGH
cell, coloured by the greatest distance among its THROUGH cells that the band lies before the skin along the ray: under 1 mm yellow, 1 to 2 mm orange,
2 to 4 mm red, 4 mm or more purple. Right: the same colours on the px of the five triangles 43138, 43140, 43135, 43143, 43133 alone.
Other colours: showing skin grey, skin behind the lips dark grey, upper teeth white, lower teeth cream, gums pink, tongue rose, lining brown, other blue."""
import numpy as np
from PIL import Image, ImageDraw
z = np.load("/dev/shm/mi/b5836/ray42.npz"); S = 4; H, W = 590, 681
COL = np.array([[150, 150, 150], [70, 70, 70], [255, 255, 255], [240, 225, 170], [235, 150, 160], [200, 80, 110], [120, 70, 30], [60, 90, 200], [0, 0, 0]], np.uint8)
k = z["K"][::S, ::S].astype(int); k[k < 0] = 8; gap = z["gap"].astype(np.float32).reshape(H, S, W, S)
def bits(nm): return np.unpackbits(z[nm])[:H * S * W * S].reshape(H, S, W, S).astype(bool)
def pane(mask, nm):
    g = np.where(mask, gap, -1.0).max(axis=(1, 3)); im = COL[k].copy(); n = []
    for lo, hi, c in ((0, 1, (255, 235, 0)), (1, 2, (255, 150, 0)), (2, 4, (255, 0, 0)), (4, 1e9, (150, 0, 200))): m = (g >= lo) & (g < hi); im[m] = c; n.append(int(m.sum()))
    print(f"pic_ray.py: {nm}: px under 1 mm {n[0]}, 1 to 2 {n[1]}, 2 to 4 {n[2]}, 4 or more {n[3]}; in all {sum(n)}"); return im
out = np.zeros((H + 24, 2 * W + 8, 3), np.uint8); out[24:, :W] = pane(bits("thr"), "every THROUGH px"); out[24:, W + 8:] = pane(bits("five"), "the five triangles' px")
im = Image.fromarray(out); d = ImageDraw.Draw(im); d.text((6, 6), "VT102f, the laugh, E0, both sides: mm the band lies before the skin (yellow <1, orange 1-2, red 2-4, purple 4+)", fill=(255, 255, 255)); d.text((W + 14, 6), "the same, the five triangles 43138, 43140, 43135, 43143, 43133 alone", fill=(255, 255, 255))
im.save("/dev/shm/mi/b5836_ray.png"); print("pic_ray.py:", im.size)
