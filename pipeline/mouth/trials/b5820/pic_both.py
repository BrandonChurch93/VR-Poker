#!/usr/bin/env python3
"""pic_both.py: a painting (not a still) of both102.npz: VT102f at the laugh's peak from E0, the lay's box x 300..980, y 130..719 at 1 px a px (each px takes
the top-left of its 16 cells, nearest, no filter); left the rule on, right the rule off with the cells that read THROUGH in red (a px red where any of its
16 cells reads THROUGH). Colours: showing skin grey, skin behind the lips dark grey, upper teeth white, lower teeth cream, gums pink, tongue rose,
lining brown, other blue, nothing black."""
import numpy as np
from PIL import Image, ImageDraw
z = np.load("/dev/shm/mi/b5820/both102.npz"); S = 4; H, W = 590, 681
COL = np.array([[150, 150, 150], [70, 70, 70], [255, 255, 255], [240, 225, 170], [235, 150, 160], [200, 80, 110], [120, 70, 30], [60, 90, 200], [0, 0, 0]], np.uint8)
def pane(K, thr=None):
    k = K[::S, ::S].astype(int); k[k < 0] = 8; im = COL[k]
    if thr is not None: im[thr.reshape(H, S, W, S).any(axis=(1, 3))] = (255, 0, 0)
    return im
thr = np.unpackbits(z["E0_thr"])[:H * S * W * S].reshape(H * S, W * S).astype(bool)
out = np.zeros((H + 24, 2 * W + 8, 3), np.uint8); out[24:, :W] = pane(z["E0_Kon"]); out[24:, W + 8:] = pane(z["E0_K"], thr)
im = Image.fromarray(out); d = ImageDraw.Draw(im); d.text((6, 6), "VT102f, the laugh, E0: the lay's rule ON (the game page: one side)", fill=(255, 255, 255)); d.text((W + 14, 6), "rule OFF (both sides, as the bench's parts picture); red = THROUGH", fill=(255, 255, 255))
im.save("/dev/shm/mi/b5820_both.png"); print("pic_both.py:", im.size, "red px", int(thr.reshape(H, S, W, S).any(axis=(1, 3)).sum()))
