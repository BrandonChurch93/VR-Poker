#!/usr/bin/env python3
# pic_bar4.py: the picture of bar4.py's read: the close lit still in hand of the carried film file at the widest speech (lit/vt94c_twin, 13.3 degrees,
# 1280 x 720), and bar4.py's part draw of the same file. Left: still px x 500..859, y 350..639 at 2x, no filter, the place framed. Middle: still px
# x 770..830, y 365..420 at 8x, no filter, with a white frame round every px that holds a THROUGH cell. Right: the part draw of the same px, flat colours
# by part (not a still), a cell of a quarter px = 2 px here; THROUGH cells in yellow.
import numpy as np
from PIL import Image, ImageDraw, ImageFont
z = np.load("/dev/shm/mi/bar4/bar4.npz"); K = z["K"]; thr = z["thr"]; x0, y0, x1, y1 = [int(v) for v in z["box"]]; S = 4
lit = Image.open("/dev/shm/mi/lit/vt94c_twin/vince_film_cam_aaWidest.png").convert("RGB"); F = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"; f = ImageFont.truetype(F, 14); fs = ImageFont.truetype(F, 12)
COL = {-1: (0, 0, 0), 0: (214, 170, 140), 1: (150, 96, 80), 2: (245, 245, 235), 3: (120, 200, 255), 4: (230, 120, 150), 5: (200, 60, 60), 6: (70, 20, 20), 7: (90, 90, 90)}
ax0, ay0, ax1, ay1 = 500, 350, 859, 639; bx0, by0, bx1, by1 = 770, 365, 830, 420
A = lit.crop((ax0, ay0, ax1 + 1, ay1 + 1)).resize(((ax1 - ax0 + 1) * 2, (ay1 - ay0 + 1) * 2), Image.NEAREST); d = ImageDraw.Draw(A); d.rectangle([(bx0 - ax0) * 2, (by0 - ay0) * 2, (bx1 + 1 - ax0) * 2, (by1 + 1 - ay0) * 2], outline=(255, 255, 255))
B = lit.crop((bx0, by0, bx1 + 1, by1 + 1)).resize(((bx1 - bx0 + 1) * 8, (by1 - by0 + 1) * 8), Image.NEAREST); d = ImageDraw.Draw(B)
c = thr.reshape(thr.shape[0] // S, S, thr.shape[1] // S, S).sum((1, 3))
for y, x in zip(*np.where(c > 0)):
    X = (x + x0 - bx0) * 8; Y = (y + y0 - by0) * 8
    if 0 <= X < B.width and 0 <= Y < B.height: d.rectangle([X, Y, X + 7, Y + 7], outline=(255, 255, 255))
sl = (slice((by0 - y0) * S, (by1 + 1 - y0) * S), slice((bx0 - x0) * S, (bx1 + 1 - x0) * S)); k = K[sl]; im = np.zeros(k.shape + (3,), np.uint8)
for q, col in COL.items(): im[k == q] = col
im[thr[sl]] = (255, 235, 0); C = Image.fromarray(im).resize((k.shape[1] * 2, k.shape[0] * 2), Image.NEAREST)
W = A.width + B.width + C.width + 40; H = max(A.height, B.height, C.height) + 110; out = Image.new("RGB", (W, H), (24, 24, 24)); d = ImageDraw.Draw(out)
d.text((10, 6), "bar4.py (bar 4 at Vince's widest speech), the carried film file e681627e, close view 13.3 degrees, 1280 x 720", fill=(255, 255, 255), font=f)
x = 10
for p, t in ((A, "lit still in hand, px x 500..859, y 350..639, 2x, no filter;\nwhite frame: the place"), (B, "the place, px x 770..830, y 365..420, 8x, no filter;\nwhite frames: the 7 px that hold a THROUGH cell"), (C, "part draw of the same px (not a still), a cell of 1/4 px\n= 2 px here; yellow: the lining before the showing skin")):
    d.multiline_text((x, 30), t, fill=(220, 220, 220), font=fs); out.paste(p, (x, 68)); x += p.width + 10
y = 68 + max(A.height, B.height, C.height) + 10; x = 10
for q, n in ((0, "showing skin"), (1, "skin behind the lips"), (2, "upper teeth"), (3, "lower teeth"), (4, "gums"), (5, "tongue"), (6, "lining")):
    d.rectangle([x, y, x + 14, y + 14], fill=COL[q], outline=(255, 255, 255)); d.text((x + 20, y - 1), n, fill=(255, 255, 255), font=fs); x += 32 + int(d.textlength(n, font=fs))
out.save("/dev/shm/mi/probe/b5499_bar4.png"); print(out.size)
