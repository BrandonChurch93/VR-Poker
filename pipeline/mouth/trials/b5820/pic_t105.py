#!/usr/bin/env python3
"""pic_t105.py: a PAINTING OF THE LAY in pre105.npz (the third form laid IN MEMORY, no file built), NOT a still: the laugh's peak from 0.20 m left, the lay's px x 741..823, y 400..484, each cell
3 x 3 picture px (each lay px 12 x 12), NEAREST, no filter. Four tiles, a 12 px grey gap between: top row from the left of E0, bottom row from the
left of C; left the carried VT102f, right the third form in memory. Colours by the part nearest the eye: showing skin tan; skin behind the lips
pink; upper teeth white; lower teeth yellow; gums red; tongue purple; lining dark brown; other grey; nothing black. THROUGH cells cyan."""
import numpy as np
from PIL import Image
z = np.load("/dev/shm/mi/b5820/pre105.npz"); col = {-1: (0, 0, 0), 0: (196, 150, 120), 1: (230, 150, 160), 2: (250, 250, 250), 3: (240, 220, 90), 4: (200, 40, 40), 5: (150, 60, 170), 6: (70, 35, 25), 7: (120, 120, 120)}
def tile(e, nm):
    K = z[f"{e}_{nm}_K"]; thr = z[f"{e}_{nm}_thr"]; im = np.zeros(K.shape + (3,), np.uint8)
    for k, v in col.items(): im[K == k] = v
    im[thr] = (0, 255, 255); print(f"pic_t105.py: {e} {nm}: THROUGH cells in the tile {int(thr.sum())}; lining cells {int((K == 6).sum())}; cells of skin behind the lips {int((K == 1).sum())}"); return np.repeat(np.repeat(im, 3, 0), 3, 1)
rows = []
for e in ("E0+L20", "C+L20"):
    a, b = tile(e, "VT102f"), tile(e, "form"); rows.append(np.concatenate([a, np.full((a.shape[0], 12, 3), 120, np.uint8), b], 1))
o = np.concatenate([rows[0], np.full((12, rows[0].shape[1], 3), 120, np.uint8), rows[1]], 0); Image.fromarray(o).save("/dev/shm/mi/b5820_t105.png"); print(f"pic_t105.py: {o.shape[1]} x {o.shape[0]} px")
