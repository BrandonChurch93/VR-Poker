#!/usr/bin/env python3
"""pic_c5.py (WORDS_c5.md; pushed before its run): the picture of seat101.out. Film, the widest speech, the seat's 70 degrees: px x 637..676, y 353..392 (40 x 40 px),
each px 10 times its size, nearest, no smoothing: today's still (VT96f, lmB_f70), VT99f's still (v99B_f70), and VT99f's with rule (P3s)'s two px of today boxed.
No draw, no build, no bar."""
import os, numpy as np
from PIL import Image, ImageDraw
k = 10; xa, ya = 637, 353; OUT = "/dev/shm/mi/vt101/b5675_c5_seat.png"; im = Image.new("RGB", (3 * 400 + 48, 440), (22, 22, 28)); dr = ImageDraw.Draw(im)
for i, (nm, d, box) in enumerate((("today VT96f (lmB_f70)", "lmB_f70", False), ("VT99f (v99B_f70)", "v99B_f70", False), ("today, (P3s)'s 2 px boxed", "lmB_f70", True))):
    F = np.asarray(Image.open(f"/dev/shm/mi/lit/{d}/vince_film_cam_aaWidest.png").convert("RGB")); p = Image.fromarray(F[ya:ya + 40, xa:xa + 40]).resize((400, 400), Image.NEAREST)
    if box: ImageDraw.Draw(p).rectangle([(657 - xa) * k - 2, (372 - ya) * k - 2, (658 - xa) * k + 1, (374 - ya) * k + 1], outline=(0, 255, 255))
    im.paste(p, (12 + i * 412, 28)); dr.text((12 + i * 412, 10), nm, fill=(235, 235, 235))
im.save(OUT); print(f"the picture {OUT}: {im.size[0]} x {im.size[1]} px, {os.path.getsize(OUT)} B; film, the widest speech from the seat (70 degrees), x 637..676, y 353..392 (40 x 40 px), each px 10 times its size (nearest, no smoothing); left today's still, middle VT99f's still, right today's with the two pale px boxed")
