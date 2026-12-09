#!/usr/bin/env python3
# pic_lin.py: the picture for the lining's rows: seat 1's lit still of the carried film file at the laugh (x 590..675, y 350..400, each px 10 times its
# size, nearest), twice: as drawn, and with lin2.py's read over it (per px the share of its 64 sub-px where the lining stands before the file's own skin
# seen from its back; yellow under 1 mm in the middle, orange 1 to 3 mm, red over 3 mm, each mixed in by that share).
import numpy as np
from PIL import Image, ImageDraw
K = 10; X0, Y0, X1, Y1 = 590, 350, 675, 400; BX0, BY0, S = 575, 330, 8
mm = np.load("/dev/shm/mi/gap/lin2.laugh.npy"); H, W = mm.shape; cells = mm.reshape(H // S, S, W // S, S).transpose(0, 2, 1, 3).reshape(H // S, W // S, S * S)
share = (cells > 0).mean(2); mid = np.where(share > 0, np.array([[np.median(c[c > 0]) if (c > 0).any() else 0 for c in row] for row in cells]), 0)
A = np.asarray(Image.open("/dev/shm/mi/lit/vt94_twin/vince_film_cam_laugh.png").convert("RGB")).astype(float); B = A.copy()
for y in range(Y0, Y1):
    for x in range(X0, X1):
        s_ = share[y - BY0, x - BX0]
        if s_ > 0: col = np.array((255, 255, 0) if mid[y - BY0, x - BX0] < 1 else (255, 140, 0) if mid[y - BY0, x - BX0] < 3 else (255, 0, 0), float); B[y, x] = B[y, x] * (1 - 0.8 * s_) + col * 0.8 * s_
cut = lambda Q: Image.fromarray(Q[Y0:Y1, X0:X1].astype(np.uint8)).resize(((X1 - X0) * K, (Y1 - Y0) * K), Image.NEAREST)
out = Image.new("RGB", ((X1 - X0) * K * 2 + 30, (Y1 - Y0) * K + 50), (20, 20, 20)); d = ImageDraw.Draw(out); out.paste(cut(A), (10, 40)); out.paste(cut(B), (20 + (X1 - X0) * K, 40))
d.text((10, 8), f"seat 1's lit still, the carried film file at the laugh, x {X0}..{X1 - 1}, y {Y0}..{Y1 - 1}, each px 10 times, nearest", fill=(255, 255, 255))
d.text((20 + (X1 - X0) * K, 8), f"the same with the read over it: the lining before the file's own skin, seen from its back ({(mm > 0).sum() / 64:.1f} px in area)", fill=(255, 255, 255)); d.text((20 + (X1 - X0) * K, 22), "yellow under 1 mm, orange 1 to 3 mm, red over 3 mm (the px's middle), mixed in by the px's share", fill=(255, 255, 255))
out.save("/dev/shm/mi/gap/b5411_lining_rows.png"); print(out.size, f"{(mm > 0).sum() / 64:.1f}")
