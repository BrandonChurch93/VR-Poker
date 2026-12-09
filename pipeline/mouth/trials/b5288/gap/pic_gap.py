#!/usr/bin/env python3
# pic_gap.py: the picture for item 4's rows: the laugh's peak on the carried film file (e681627e). Left: seat 1's still (70 degrees), the box part
# x 600..665, y 360..390 drawn 12 times its size, gap.py's px outlined (yellow: the px between the lower row's ends and the skin). Middle: the close
# still (13.3 degrees) of the same place at its own px times 2. Right: the copy of F2's laughing mouth (the cut, times 3).
import numpy as np, math
from PIL import Image, ImageDraw
LIT = "/dev/shm/mi/lit"; K = 12; X0, Y0, X1, Y1 = 600, 360, 665, 390
m = np.load(f"{LIT}/shares_cull/laugh.film.fitted.npz"); sh = m["share"]; bx0, by0 = int(m["box"][0]), int(m["box"][1])
low = sh[:, :, 6] >= 32; skin = (sh[:, :, 1] + sh[:, :, 2] + sh[:, :, 3] + sh[:, :, 4] + sh[:, :, 12]) >= 32; ys = np.where(low.any(1))[0]; xl, xr = np.where(low.any(0))[0].min(), np.where(low.any(0))[0].max(); G = np.zeros(low.shape, bool)
for y in range(ys.min() - 1, ys.max() + 1):
    for side in (-1, 1):
        start = ((np.where(low[y])[0].min() - 1) if side < 0 else (np.where(low[y])[0].max() + 1)) if low[y].any() else (xl + 2 if side < 0 else xr - 2); x = start
        while 0 <= x < sh.shape[1] and not skin[y, x] and abs(x - start) < 30: G[y, x] = True; x += side
S = np.asarray(Image.open(f"{LIT}/vt94_twin/vince_film_cam_laugh.png").convert("RGB")); a = Image.fromarray(S[Y0:Y1 + 1, X0:X1 + 1]).resize(((X1 - X0 + 1) * K, (Y1 - Y0 + 1) * K), Image.NEAREST)
Z = math.tan(math.radians(35)) / math.tan(math.radians(6.65)); cx0, cy0 = int(640 + (X0 - 640) * Z), int(360 + (Y0 - 360) * Z); cw, chh = int((X1 - X0 + 1) * Z), int((Y1 - Y0 + 1) * Z)
c = Image.open(f"{LIT}/vt94c_twin/vince_film_cam_laugh.png").convert("RGB").crop((cx0, cy0, cx0 + cw, cy0 + chh)).resize((cw * 2, chh * 2), Image.NEAREST)
f2 = Image.open("/dev/shm/mi/apcopy/F2.png").convert("RGB").crop((1650, 480, 1940, 648)).resize((870, 504), Image.LANCZOS)
out = Image.new("RGB", (a.size[0] + c.size[0] + 870 + 40, max(a.size[1], c.size[1], 504) + 60), (20, 20, 20)); d = ImageDraw.Draw(out); out.paste(a, (10, 30)); out.paste(c, (20 + a.size[0], 30)); out.paste(f2, (30 + a.size[0] + c.size[0], 30))
for y, x in zip(*np.where(G)):
    px, py = bx0 + x - X0, by0 + y - Y0
    if 0 <= px <= X1 - X0 and 0 <= py <= Y1 - Y0:
        for (dy, dx, l) in ((-1, 0, (0, 0, K, 0)), (1, 0, (0, K - 1, K, K - 1)), (0, -1, (0, 0, 0, K)), (0, 1, (K - 1, 0, K - 1, K))):
            Y_, X_ = y + dy, x + dx
            if not (0 <= Y_ < G.shape[0] and 0 <= X_ < G.shape[1] and G[Y_, X_]): d.line([10 + px * K + l[0], 30 + py * K + l[1], 10 + px * K + l[2], 30 + py * K + l[3]], fill=(255, 255, 0))
d.text((10, 8), f"seat 1's still, x {X0}..{X1}, y {Y0}..{Y1}, each px 12 times its size; yellow: {int(G.sum())} px between the lower row's ends and the skin", fill=(255, 255, 255))
d.text((20 + a.size[0], 8), "the close still (13.3 degrees), the same place, its px twice their size", fill=(255, 255, 255)); d.text((30 + a.size[0] + c.size[0], 8), "the copy of F2's laughing mouth (the cut, 3 times, Lanczos)", fill=(255, 255, 255))
out.save("/dev/shm/mi/gap/b5411_gap_rows.png"); print(out.size, int(G.sum()))
