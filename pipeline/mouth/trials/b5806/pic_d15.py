#!/usr/bin/env python3
"""pic_d15.py: a PAINTING OF THE LAY in d15.npz, NOT a still: the laugh's peak from D15 (0, 1.10, 0.898), VT102f, the px x 400..779, y 300..439
of the lay, one picture px a cell (16 cells a px of the lay: each lay px is 4 x 4 picture px, as laid, no filter, no scaling). Colours by the
part nearest the eye: showing skin tan; skin behind the lips pink; upper teeth white; lower teeth yellow; gums red; tongue purple; lining dark
brown; other grey; nothing black. PAST BACK cells green, each in a green box of 9 cells' reach. THROUGH cells would be cyan (the tool counts them)."""
import numpy as np
from PIL import Image
z = np.load("/dev/shm/mi/b5806/d15.npz"); S = 4; X0, Y0 = 300, 130; a, b, c, d = 400, 300, 779, 439; sl = (slice((b - Y0) * S, (d + 1 - Y0) * S), slice((a - X0) * S, (c + 1 - X0) * S))
K = z["VT102f_K"][sl]; thr = z["VT102f_thr"][sl]; pb = z["VT102f_pb"][sl]
col = {-1: (0, 0, 0), 0: (196, 150, 120), 1: (230, 150, 160), 2: (250, 250, 250), 3: (240, 220, 90), 4: (200, 40, 40), 5: (150, 60, 170), 6: (70, 35, 25), 7: (120, 120, 120)}
im = np.zeros(K.shape + (3,), np.uint8)
for k, v in col.items(): im[K == k] = v
im[thr] = (0, 255, 255)
for y, x in zip(*np.where(pb)):
    y0, y1, x0, x1 = max(y - 9, 0), min(y + 9, K.shape[0] - 1), max(x - 9, 0), min(x + 9, K.shape[1] - 1); im[y0, x0:x1 + 1] = im[y1, x0:x1 + 1] = (0, 255, 0); im[y0:y1 + 1, x0] = im[y0:y1 + 1, x1] = (0, 255, 0)
im[pb] = (0, 255, 0)
Image.fromarray(im).save("/dev/shm/mi/b5806_d15.png"); print(f"pic_d15.py: {im.shape[1]} x {im.shape[0]} px; THROUGH cells in the crop {int(thr.sum())}; PAST BACK cells in the crop {int(pb.sum())}; cells by part: " + ", ".join(f"{k}: {int((K == k).sum())}" for k in sorted(col)))
