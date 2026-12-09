#!/usr/bin/env python3
# pic_both.py <out png>: the picture of both.py's read. Left: sheet 13's close laugh cell of the carried film file's still (720 x 450, the still's own px,
# 1 to 1, no filter). Right: the same cell drawn by part from the file alone (skin grey, upper teeth white, lower teeth cream, tongue pink, gums red,
# lining dark red, nothing of the head black), the bright orange-red px of rq3's rule in yellow. Below: the checker's place (cell x 340..389, y 238..253)
# 8 times its size, nearest px, no smoothing, the still first and the part drawing beside it.
import sys, numpy as np
from PIL import Image, ImageDraw
A = np.asarray(Image.open("/dev/shm/mi/lit/vt94c_twin/vince_film_cam_laugh.png").convert("RGB"))[195:645, 235:955]; P = np.load("/dev/shm/mi/gap/both.part.npy"); O = np.load("/dev/shm/mi/gap/both.orange.npy")
COL = {-1: (0, 0, 0), 0: (120, 120, 120), 1: (255, 255, 255), 2: (235, 225, 170), 3: (240, 130, 160), 4: (200, 40, 40), 5: (90, 10, 10), 6: (40, 40, 90), 7: (40, 90, 40)}
D = np.zeros(A.shape, np.uint8)
for k, c in COL.items(): D[P == k] = c
D[O] = (255, 255, 0)
out = Image.new("RGB", (720 * 2 + 12, 450 + 12 + 16 * 8 + 44), (30, 30, 30)); out.paste(Image.fromarray(A), (0, 0)); out.paste(Image.fromarray(D), (732, 0))
for i, src in enumerate((A, D)):
    cut = Image.fromarray(np.ascontiguousarray(src[238:254, 340:390])).resize((50 * 8, 16 * 8), Image.NEAREST); out.paste(cut, (i * 412, 462))
d = ImageDraw.Draw(out)
for ox in (0, 732):
    for (x0, y0, x1, y1) in ((180, 172, 235, 228), (500, 162, 525, 192), (336, 268, 399, 278), (330, 240, 400, 252)): d.rectangle((ox + x0 - 2, y0 - 2, ox + x1 + 2, y1 + 2), outline=(0, 255, 255))
d.text((4, 593), "left: the still's cell, 1 to 1, no filter.  right: by part from the file (skin grey, teeth white/cream, tongue pink, gums red, lining dark red);", fill=(255, 255, 255))
d.text((4, 606), "yellow: R over 180 and R over G over 1.9 on the still. boxes: the readers' places (a) corners, (b) checker, (c) line.", fill=(255, 255, 255))
d.text((4, 619), "below left: the checker's place, cell x 340..389, y 238..253, 8 times, nearest px (still, then parts).", fill=(255, 255, 255))
out.save(sys.argv[1])
