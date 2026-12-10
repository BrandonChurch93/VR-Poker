#!/usr/bin/env python3
"""pic_c2.py (WORDS_c2.md; pushed before its run): the picture of light100.out. VT100f's ONE draw v100B_f13, the laugh's peak close, the box x 690..769, y 350..439,
each px 6 times its size, nearest, no smoothing: bare, and with the three groups of light100.out boxed by their own boxes (cyan: the 17, 5 and 3 px that read as a
mix with the lip beside; yellow: the 13 px whose faces point another way). No draw, no build, no bar."""
import os, numpy as np
from PIL import Image, ImageDraw
F = np.asarray(Image.open("/dev/shm/mi/lit/v100B_f13/vince_film_cam_laugh.png").convert("RGB")); xa, ya, xb, yb, k = 690, 350, 769, 439, 6; OUT = "/dev/shm/mi/vt100/b5675_c2_light.png"
def pan(boxes):
    im = Image.fromarray(F[ya:yb + 1, xa:xb + 1]).resize(((xb - xa + 1) * k, (yb - ya + 1) * k), Image.NEAREST); dr = ImageDraw.Draw(im)
    for (x1, y1, x2, y2, col) in boxes: dr.rectangle([(x1 - xa) * k - 2, (y1 - ya) * k - 2, (x2 + 1 - xa) * k + 1, (y2 + 1 - ya) * k + 1], outline=col)
    return im
B = [(697, 417, 713, 433, (0, 255, 255)), (723, 401, 727, 405, (0, 255, 255)), (717, 410, 719, 412, (0, 255, 255)), (749, 362, 752, 371, (255, 255, 0))]
a, b = pan([]), pan(B); out = Image.new("RGB", (a.width * 2 + 36, a.height + 36), (22, 22, 28)); dr = ImageDraw.Draw(out); out.paste(a, (12, 24)); out.paste(b, (24 + a.width, 24))
dr.text((12, 8), "VT100f, its draw, laugh close, x 690..769, y 350..439, each px 6 times, nearest; bare", fill=(235, 235, 235)); dr.text((24 + a.width, 8), "the same; cyan: 17, 5, 3 px (mix with the lip beside); yellow: 13 px", fill=(235, 235, 235))
out.save(OUT); print(f"the picture {OUT}: {out.width} x {out.height} px, {os.path.getsize(OUT)} B")
