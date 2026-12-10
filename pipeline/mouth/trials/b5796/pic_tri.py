#!/usr/bin/env python3
"""pic_tri.py: a picture of tri102.npz, NOT a still: the lay's parts from L20 (0.20 m to the eye's left) at the laugh's peak, still px x 741..823,
y 400..484, each of the lay's cells (16 a px) drawn as 2 x 2 px by NEAREST, so 8 times the still's size. Left: the carried film file VT102f. Right:
file B (the joiner's top d3a519d4's, e46e8164). Colours: showing skin tan; skin behind the lips brown; upper teeth white; lower teeth light grey;
gums pink; tongue rose; lining dark purple; other blue-grey; nothing black. RED: THROUGH cells. YELLOW: the seam's cells with showing skin within
15 mm behind them. A 12 px dark gap parts the two."""
import numpy as np
from PIL import Image
z = np.load("/dev/shm/mi/b5796/tri102.npz"); col = np.array([[205, 160, 125], [120, 80, 60], [250, 250, 250], [200, 200, 200], [240, 140, 160], [200, 80, 100], [70, 30, 80], [90, 100, 120], [0, 0, 0]], np.uint8)
def pane(tag):
    K = z[tag + "_K"].astype(int); im = col[np.where(K < 0, 8, K)]; im[z[tag + "_sthr"]] = (255, 230, 0); im[z[tag + "_thr"]] = (255, 0, 0); return np.repeat(np.repeat(im, 2, 0), 2, 1)
a, b = pane("VT102f"), pane("fileB"); out = np.concatenate([a, np.full((a.shape[0], 12, 3), 25, np.uint8), b], 1); Image.fromarray(out).save("/dev/shm/mi/b5796_tri.png")
print(f"pic_tri.py: {out.shape[1]} x {out.shape[0]} px; VT102f red cells {int(z['VT102f_thr'].sum())}, yellow {int(z['VT102f_sthr'].sum())}; file B red {int(z['fileB_thr'].sum())}, yellow {int(z['fileB_sthr'].sum())}")
