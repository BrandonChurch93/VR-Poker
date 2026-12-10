#!/usr/bin/env python3
"""pic_pale2.py <out.png> (b5700/WORDS_2.md): the mouth's corner round the first still's px (654, 362) on the still in hand and the six draws of B5700 (2):
the same place of the head in each (the first still's x 644..665, y 354..371, carried by the angle and the size), enlarged by whole numbers, nearest px, no
smoothing; nothing drawn over the crops. Seven crops in two columns; the words under each give the still, its px box and the times."""
import sys, math, numpy as np
from PIL import Image, ImageDraw, ImageFont
LIT = "/dev/shm/mi/lit"; T35 = math.tan(math.radians(35.0))
try: f = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 12)
except Exception: f = ImageFont.load_default()
S = (("lmB_r70", 70.0, 1.0, 12, "in hand"), ("k2_r70x2", 70.0, 2.0, 6, "new"), ("k2_r70x15", 70.0, 1.5, 8, "new"), ("k2_r69", 69.0, 1.0, 12, "new"), ("k2_r71", 71.0, 1.0, 12, "new"), ("k2_r68", 68.0, 1.0, 12, "new"), ("k2_r72", 72.0, 1.0, 12, "new"))
CW, CH = 22 * 12, 18 * 12; W = 20 + CW + 40 + CW + 20; H = 20 + 4 * (CH + 46); out = Image.new("RGB", (W, H), (22, 22, 28)); d = ImageDraw.Draw(out)
for i, (lab, fov, k, z, what) in enumerate(S):
    g = T35 / math.tan(math.radians(fov / 2)); x0 = int(round((640 + (644 - 640) * g) * k)); y0 = int(round((360 + (354 - 360) * g) * k)); n = CW // z; m = CH // z
    im = Image.open(f"{LIT}/{lab}/vince_rough_cam_laugh.png").convert("RGB"); c = im.crop((x0, y0, x0 + n, y0 + m)).resize((n * z, m * z), Image.NEAREST); X = 20 + (i % 2) * (CW + 40); Y = 20 + (i // 2) * (CH + 46); out.paste(c, (X, Y))
    a = np.asarray(im).astype(float); qx, qy = int(math.floor((640 + 14.5 * g) * k)), int(math.floor((360 + 2.5 * g) * k))
    d.text((X, Y + CH + 3), f"{fov:g} degrees, {int(1280 * k)} x {int(720 * k)} ({what})", fill=(210, 210, 210), font=f)
    d.text((X, Y + CH + 18), f"x {x0}..{x0 + n - 1}, y {y0}..{y0 + m - 1}; each px {z} times", fill=(210, 210, 210), font=f)
out.save(sys.argv[1]); print(sys.argv[1], out.size)
