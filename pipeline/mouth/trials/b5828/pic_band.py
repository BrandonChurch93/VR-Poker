#!/usr/bin/env python3
"""pic_band.py: a PAINTING OF THE LAY in band42.npz, NOT a still: the laugh's peak from E0, the lay's box x 300..980, y 130..719 at 1 px a px (each px
takes the top-left of its 16 cells, nearest, no filter). Three tiles, an 8 px gap: left VT102f drawn on both sides; middle the band's form (in memory,
no file) drawn on both sides; right the form drawn on one side (the game page's rule). A px is red where any of its 16 cells reads THROUGH.
Colours: showing skin grey, skin behind the lips dark grey, upper teeth white, lower teeth cream, gums pink, tongue rose, lining brown, other blue."""
import numpy as np
from PIL import Image, ImageDraw
z = np.load("/dev/shm/mi/b5828/band42.npz"); S = 4; H, W = 590, 681
COL = np.array([[150, 150, 150], [70, 70, 70], [255, 255, 255], [240, 225, 170], [235, 150, 160], [200, 80, 110], [120, 70, 30], [60, 90, 200], [0, 0, 0]], np.uint8)
def pane(nm):
    k = z[nm + "_K"][::S, ::S].astype(int); k[k < 0] = 8; im = COL[k]; thr = np.unpackbits(z[nm + "_thr"])[:H * S * W * S].reshape(H, S, W, S).astype(bool).any(axis=(1, 3)); im[thr] = (255, 0, 0); print(f"pic_band.py: {nm}: red px {int(thr.sum())}"); return im
out = np.zeros((H + 24, 3 * W + 16, 3), np.uint8); labels = (("c_off", "VT102f, both sides"), ("f_off", "the band's form in memory, both sides"), ("f_on", "the form, one side (the game page's rule)"))
for i, (nm, _) in enumerate(labels): out[24:, i * (W + 8):i * (W + 8) + W] = pane(nm)
im = Image.fromarray(out); d = ImageDraw.Draw(im)
for i, (_, t) in enumerate(labels): d.text((i * (W + 8) + 6, 6), t + "; the laugh, E0; red = THROUGH", fill=(255, 255, 255))
im.save("/dev/shm/mi/b5828_band.png"); print("pic_band.py:", im.size)
