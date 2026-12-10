#!/usr/bin/env python3
"""pic_triA.py: a picture of tri102.npz and triA.npz, NOT a still: the lay's parts from L20 at the laugh's peak, still px x 741..823, y 400..484,
each of the lay's cells (16 a px) drawn as 2 x 2 px by NEAREST (8 times the still's size). Left to right: the carried film file VT102f; file B
(the joiner's top's, e46e8164); file A (main's, 51a5f218; it has no note of the skin behind the lips, so all its skin is tan). Colours as
pic_tri.py: showing skin tan; skin behind the lips brown; upper teeth white; lining dark purple; other blue-grey; nothing black. RED: THROUGH
cells. YELLOW: the seam's cells with showing skin within 15 mm behind them. 12 px dark gaps part the three."""
import numpy as np
from PIL import Image
z = dict(np.load("/dev/shm/mi/b5796/tri102.npz")); z.update(dict(np.load("/dev/shm/mi/b5796/triA.npz"))); col = np.array([[205, 160, 125], [120, 80, 60], [250, 250, 250], [200, 200, 200], [240, 140, 160], [200, 80, 100], [70, 30, 80], [90, 100, 120], [0, 0, 0]], np.uint8)
def pane(tag):
    K = z[tag + "_K"].astype(int); im = col[np.where(K < 0, 8, K)]; im[z[tag + "_sthr"]] = (255, 230, 0); im[z[tag + "_thr"]] = (255, 0, 0); return np.repeat(np.repeat(im, 2, 0), 2, 1)
p = [pane(t) for t in ("VT102f", "fileB", "fileA")]; gap = np.full((p[0].shape[0], 12, 3), 25, np.uint8); out = np.concatenate([p[0], gap, p[1], gap, p[2]], 1); Image.fromarray(out).save("/dev/shm/mi/b5796_triA.png")
print(f"pic_triA.py: {out.shape[1]} x {out.shape[0]} px; red cells: VT102f {int(z['VT102f_thr'].sum())}, file B {int(z['fileB_thr'].sum())}, file A {int(z['fileA_thr'].sum())}; yellow: {int(z['VT102f_sthr'].sum())}, {int(z['fileB_sthr'].sum())}, {int(z['fileA_sthr'].sum())}")
