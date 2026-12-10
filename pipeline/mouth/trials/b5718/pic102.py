#!/usr/bin/env python3
"""pic102.py: a picture for the report on VT102f. The widest speech close stills (13.3 degrees) of the base VT101f (v101B_f13) and the trial VT102f (v102B_f13):
two boxes of 40 x 30 px, each px drawn 10 times its size, nearest neighbour, no other filter; and beside each pair the px that differ by over 2 of 255 in
white. No draw; reads two stills in shared memory; writes one png to shared memory."""
import numpy as np
from PIL import Image, ImageDraw
L = "/dev/shm/mi/lit"; W0 = np.asarray(Image.open(f"{L}/v101B_f13/vince_film_cam_aaWidest.png").convert("RGB")); W1 = np.asarray(Image.open(f"{L}/v102B_f13/vince_film_cam_aaWidest.png").convert("RGB")); dm = np.abs(W1.astype(int) - W0.astype(int)).max(2) > 2; k = 10
def crop(A, x, y): return Image.fromarray(A[y:y + 30, x:x + 40]).resize((400, 300), Image.NEAREST)
P = Image.new("RGB", (3 * 400 + 4 * 12, 2 * (300 + 34) + 44), (22, 22, 28)); dr = ImageDraw.Draw(P)
dr.text((12, 6), "Film, the widest speech, close 13.3 deg, seat 1's eye. Each px drawn 10x, nearest neighbour, no other filter.", fill=(235, 235, 235)); dr.text((12, 20), "LEFT the base VT101f 80d6a64d | MIDDLE the trial VT102f 20dd89b6 (8 gums rows out 0.75 mm) | RIGHT white = px that differ by over 2 of 255", fill=(235, 235, 235))
for r, (nm, x, y) in enumerate((("the left box, x 573..612, y 547..576", 573, 547), ("the right box, x 695..734, y 552..581", 695, 552))):
    yy = 44 + r * 334; n = int(dm[y:y + 30, x:x + 40].sum()); dr.text((12, yy), f"{nm}: {n} px of the 1,200 differ by over 2", fill=(235, 235, 235))
    for c, im in enumerate((crop(W0, x, y), crop(W1, x, y), Image.fromarray((dm[y:y + 30, x:x + 40] * 255).astype("u1")).convert("RGB").resize((400, 300), Image.NEAREST))): P.paste(im, (12 + c * 412, yy + 16))
P.save("/dev/shm/mi/vt102/b5718_vt102f.png"); print(P.size, int(dm.sum()), "px differ by over 2 in the whole still;", int(dm[547:577, 573:613].sum()), "in the left box,", int(dm[552:582, 695:735].sum()), "in the right box")
