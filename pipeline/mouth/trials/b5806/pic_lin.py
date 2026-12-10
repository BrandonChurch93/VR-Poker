#!/usr/bin/env python3
"""pic_lin.py: a DIAGRAM of lin102.npz, NOT a still and not a lay: the 24,930 points on VT102f's 554 lining triangles, seen from in front of
Vince's face along the room's -x (across = the room's -z, up = the room's y), 8 px a mm, each point a 3 x 3 px dot. Upper pane: the laugh's
peak. Lower pane: the widest speech. DARK GREY: a point farther than 10 mm from the showing skin. LIGHT GREY: within 10 mm and not outside.
RED: outside the showing skin by more than 0.05 mm (within 10 mm). YELLOW: such a point on triangle 43156. Red and yellow are drawn last.
A 12 px gap parts the panes."""
import numpy as np
from PIL import Image
z = np.load("/dev/shm/mi/b5806/lin102.npz"); k = 8; P = np.concatenate([z["laugh_pts"], z["wide_pts"]]); lo = np.array([(-P[:, 2]).min(), P[:, 1].min()]) - 3; hi = np.array([(-P[:, 2]).max(), P[:, 1].max()]) + 3
Wp, Hp = int((hi[0] - lo[0]) * k), int((hi[1] - lo[1]) * k)
def pane(pk):
    pts, D, out, tri = z[pk + "_pts"], z[pk + "_D"], z[pk + "_out"], z[pk + "_tri"]; im = np.full((Hp, Wp, 3), 22, np.uint8); x = ((-pts[:, 2] - lo[0]) * k).astype(int); y = ((hi[1] - pts[:, 1]) * k).astype(int)
    def dots(m, col):
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1): im[np.clip(y[m] + dy, 0, Hp - 1), np.clip(x[m] + dx, 0, Wp - 1)] = col
    dots(D > 10, (70, 70, 78)); dots((D <= 10) & ~out, (170, 170, 175)); dots(out, (255, 40, 40)); dots(out & (tri == 43156), (255, 230, 0))
    print(f"pic_lin.py: {pk}: red points {int(out.sum())}, of them yellow {int((out & (tri == 43156)).sum())}; light grey {int(((D <= 10) & ~out).sum())}; dark grey {int((D > 10).sum())}"); return im
a, b = pane("laugh"), pane("wide"); o = np.concatenate([a, np.full((12, Wp, 3), 120, np.uint8), b], 0); Image.fromarray(o).save("/dev/shm/mi/b5806_lin.png"); print(f"pic_lin.py: {o.shape[1]} x {o.shape[0]} px, 8 px a mm")
