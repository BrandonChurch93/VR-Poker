#!/usr/bin/env python3
"""pic103.py: a picture for the report on VT103r. The widest speech close stills (13.3 degrees, seat 1's eye) of the base, the carried rough ad91a0d7
(k3_c13), and of the trial VT103r (v103B_r13): the two boxes of 40 x 30 px of pic_gate.py, each px drawn 10 times its size, nearest neighbour, no other
filter; and beside each pair the px that differ by over 2 of 255 in white. No draw; reads two stills in shared memory; writes one png to shared memory."""
import numpy as np
from PIL import Image, ImageDraw
L = "/dev/shm/mi/lit"; W0 = np.asarray(Image.open(f"{L}/k3_c13/vince_rough_cam_aaWidest.png").convert("RGB")); W1 = np.asarray(Image.open(f"{L}/v103B_r13/vince_rough_cam_aaWidest.png").convert("RGB")); dm = np.abs(W1.astype(int) - W0.astype(int)).max(2) > 2
def crop(A, x, y): return Image.fromarray(A[y:y + 30, x:x + 40]).resize((400, 300), Image.NEAREST)
P = Image.new("RGB", (3 * 400 + 4 * 12, 2 * (300 + 34) + 44), (22, 22, 28)); dr = ImageDraw.Draw(P)
dr.text((12, 6), "Rough, the widest speech, close 13.3 deg, seat 1's eye. Each px drawn 10x, nearest neighbour, no other filter.", fill=(235, 235, 235)); dr.text((12, 20), "LEFT the base, carried rough ad91a0d7 | MIDDLE the trial VT103r f1129ab9 (10 gums rows out 1.0 and 2.0 mm) | RIGHT white = px that differ by over 2 of 255", fill=(235, 235, 235))
for r, (nm, x, y) in enumerate((("patch 2's box, x 557..596, y 535..564", 557, 535), ("patch 1's box, x 710..749, y 535..564", 710, 535))):
    yy = 44 + r * 334; n = int(dm[y:y + 30, x:x + 40].sum()); dr.text((12, yy), f"{nm}: {n} px of the 1,200 differ by over 2", fill=(235, 235, 235))
    for c, im in enumerate((crop(W0, x, y), crop(W1, x, y), Image.fromarray((dm[y:y + 30, x:x + 40] * 255).astype("u1")).convert("RGB").resize((400, 300), Image.NEAREST))): P.paste(im, (12 + c * 412, yy + 16))
P.save("/dev/shm/mi/vt103/b5758_vt103r.png"); print(P.size, int(dm.sum()), "px differ by over 2 in the whole still;", int(dm[535:565, 557:597].sum()), "in patch 2's box,", int(dm[535:565, 710:750].sum()), "in patch 1's box")
