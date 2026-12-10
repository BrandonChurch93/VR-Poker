#!/usr/bin/env python3
"""pic_c3.py (WORDS_c3.md; pushed before its run): the picture of lowrow100.out. Film VT99f's wide close still v99B_f13, two boxes of 40 x 30 px, each px 10 times
its size, nearest, no smoothing: the left end (x 564..603, y 546..575) and the right end (x 700..739, y 552..581), bare and with rule (P6)'s groups' own boxes.
No draw, no build, no bar."""
import os, numpy as np
from PIL import Image, ImageDraw
F = np.asarray(Image.open("/dev/shm/mi/lit/v99B_f13/vince_film_cam_aaWidest.png").convert("RGB")); k = 10; OUT = "/dev/shm/mi/vt100/b5675_c3_lowrow.png"
def pan(xa, ya, boxes):
    im = Image.fromarray(F[ya:ya + 30, xa:xa + 40]).resize((40 * k, 30 * k), Image.NEAREST); dr = ImageDraw.Draw(im)
    for (x1, y1, x2, y2) in boxes: dr.rectangle([(x1 - xa) * k - 2, (y1 - ya) * k - 2, (x2 + 1 - xa) * k + 1, (y2 + 1 - ya) * k + 1], outline=(0, 255, 255))
    return im
L = [(581, 559, 586, 562), (584, 564, 585, 564)]; R = [(714, 571, 723, 572), (721, 566, 726, 567)]; P = [pan(564, 546, []), pan(564, 546, L), pan(700, 552, []), pan(700, 552, R)]
out = Image.new("RGB", (2 * 400 + 36, 2 * 300 + 60), (22, 22, 28)); dr = ImageDraw.Draw(out)
for i, (im, nm) in enumerate(zip(P, ["left end, x 564..603, y 546..575, each px 10 times, nearest; bare", "the same; (P6)'s groups boxed (15 px and 2 px)", "right end, x 700..739, y 552..581, each px 10 times, nearest; bare", "the same; (P6)'s groups boxed (12 px and 9 px)"])):
    x, y = 12 + (i % 2) * 412, 24 + (i // 2) * 324; out.paste(im, (x, y)); dr.text((x, y - 14), nm, fill=(235, 235, 235))
out.save(OUT); print(f"the picture {OUT}: {out.width} x {out.height} px, {os.path.getsize(OUT)} B")
