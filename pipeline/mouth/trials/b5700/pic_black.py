#!/usr/bin/env python3
"""pic_black.py <out.png>: the picture of b5700 (1). Five crops of rough stills at the laugh's peak from seat 1's eye, the lower teeth's upper edge, stacked;
each px drawn as whole px (nearest, no smoothing): four stills of 1280 x 720, 56 x 24 px each drawn 8 times; one of 2560 x 1440, 112 x 48 px each drawn 4 times.
No mark is laid on the pictures; the px of [0, 0, 0] are named in the line under each. No approved file is used."""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
L = "/dev/shm/mi/lit"; ROWS = (("lmB_r35", "VT95r, 35 degrees, 1280 x 720", (600, 380, 656, 404), 8), ("k1_c35", "the carried rough, 35 degrees, 1280 x 720", (600, 380, 656, 404), 8),
    ("k1_r30", "VT95r, 30 degrees, 1280 x 720", (596, 389, 652, 413), 8), ("k1_r40", "VT95r, 40 degrees, 1280 x 720", (602, 376, 658, 400), 8), ("k1_r35x2", "VT95r, 35 degrees, 2560 x 1440", (1200, 760, 1312, 808), 4))
try: f = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
except Exception: f = ImageFont.load_default()
W = 20 + 620 + 20  # MENDED after the first run (one mend, pushed before the rerun): the first line under each crop ran off the right edge at 488 px; the sheet is 660 px broad now. Nothing else is changed.
H = 20 + len(ROWS) * (192 + 44); s = Image.new("RGB", (W, H), (22, 22, 28)); d = ImageDraw.Draw(s); y = 20
for lab, nm, bx, z in ROWS:
    a = Image.open(f"{L}/{lab}/vince_rough_cam_laugh.png").convert("RGB"); c = a.crop(bx); m = np.asarray(c).max(2) == 0; ys, xs = np.where(m)
    s.paste(c.resize(((bx[2] - bx[0]) * z, (bx[3] - bx[1]) * z), Image.NEAREST), (20, y))
    d.text((20, y + 194), f"{nm}; x {bx[0]}..{bx[2] - 1}, y {bx[1]}..{bx[3] - 1}, each px {z} times (nearest)", fill=(210, 210, 210), font=f)
    d.text((20, y + 211), "px of [0, 0, 0]: " + (", ".join(f"({x + bx[0]}, {yy + bx[1]})" for yy, x in zip(ys, xs)) if len(ys) else "none"), fill=(210, 210, 210), font=f); y += 192 + 44
    print(lab, bx, "px of [0, 0, 0] in the crop:", [(int(x + bx[0]), int(yy + bx[1])) for yy, x in zip(ys, xs)])
s.save(sys.argv[1]); print(sys.argv[1], s.size)
