#!/usr/bin/env python3
"""pic_seat.py: a picture of seat102.npz, NOT a still: the lay's parts of the carried rough file ad91a0d7 at the laugh's peak, still px x 410..769,
y 335..479, each of the lay's cells (16 a px) drawn as ONE px (4 times the still's size, no filter). Upper pane: from my draws' eye E0
(0, 1.25, 0.898). Lower pane: from the code's seat eye C (0, 1.20, 0.90). Colours: showing skin tan; skin behind the lips brown; upper teeth white;
lower teeth light grey; gums pink; tongue rose; lining dark purple; other blue-grey; nothing black. RED: THROUGH cells. GREEN: cells of the lower
teeth in px that stand apart from the row (the (P6) count). A 12 px dark gap parts the two."""
import numpy as np
from scipy import ndimage as ndi
from PIL import Image
z = np.load("/dev/shm/mi/b5806/seat102.npz"); S = 4; X0, Y0, X1, Y1 = 410, 335, 769, 479
col = np.array([[205, 160, 125], [120, 80, 60], [250, 250, 250], [200, 200, 200], [240, 140, 160], [200, 80, 100], [70, 30, 80], [90, 100, 120], [0, 0, 0]], np.uint8)
def pane(e):
    K = z[f"laugh_rough_{e}_K"].astype(int); t = z[f"laugh_rough_{e}_thr"]; low = (K == 3).reshape(K.shape[0] // S, S, K.shape[1] // S, S).any(axis=(1, 3)); lab, ng = ndi.label(low, structure=np.ones((3, 3), bool))
    ap = np.zeros_like(low)
    if ng: sz = np.bincount(lab.ravel())[1:]; ap = low & (lab != 1 + int(sz.argmax()))
    im = col[np.where(K < 0, 8, K)]; im[np.repeat(np.repeat(ap, S, 0), S, 1) & (K == 3)] = (0, 220, 0); im[t] = (255, 0, 0)
    print(f"pic_seat.py: {e}: px apart {int(ap.sum())}; THROUGH cells {int(t.sum())}"); return im[(Y0 - 330) * S:(Y1 - 330 + 1) * S, (X0 - 300) * S:(X1 - 300 + 1) * S]
a, b = pane("E0"), pane("C"); out = np.concatenate([a, np.full((12, a.shape[1], 3), 25, np.uint8), b], 0); Image.fromarray(out).save("/dev/shm/mi/b5806_seat.png"); print(f"pic_seat.py: {out.shape[1]} x {out.shape[0]} px")
