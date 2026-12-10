#!/usr/bin/env python3
"""pic_b4r.py: a picture for Report 327 (the words of WORDS_b4r.md): the BASE alone (the carried rough ad91a0d7), the laugh's peak close still k5_c13
(13.3 degrees, seat 1's eye, the base tree b581e6db): LEFT the box x 676..835, y 330..419 (160 x 90 px) each px drawn 4 times its size; RIGHT the box
x 742..771, y 362..386 (30 x 25 px) each px drawn 12 times; nearest neighbour both, no other filter. A white frame on the left marks the right box.
Bar 4's 16 px lie at x 756..757, y 369..379 (bar4s.py's print); no px is marked inside the right box. No draw; reads one still; writes one png to
shared memory. It is no read of WORDS_b4r.md: it counts nothing."""
import numpy as np
from PIL import Image, ImageDraw
W0 = np.asarray(Image.open("/dev/shm/mi/lit/k5_c13/vince_rough_cam_laugh.png").convert("RGB"))
assert W0.shape == (720, 1280, 3), W0.shape
P = Image.new("RGB", (640 + 360 + 3 * 12, 360 + 60), (22, 22, 28)); dr = ImageDraw.Draw(P)
dr.text((12, 6), "Rough, the BASE alone (carried rough ad91a0d7), the laugh's peak, close 13.3 deg, seat 1's eye. Nearest neighbour, no other filter.", fill=(235, 235, 235))
dr.text((12, 26), "LEFT x 676..835, y 330..419, each px 4x (white frame = the right box)", fill=(235, 235, 235)); dr.text((664, 26), "RIGHT x 742..771, y 362..386, each px 12x", fill=(235, 235, 235))
P.paste(Image.fromarray(W0[330:420, 676:836]).resize((640, 360), Image.NEAREST), (12, 48)); P.paste(Image.fromarray(W0[362:387, 742:772]).resize((360, 300), Image.NEAREST), (664, 48))
dr.rectangle((12 + (742 - 676) * 4 - 1, 48 + (362 - 330) * 4 - 1, 12 + (772 - 676) * 4, 48 + (387 - 330) * 4), outline=(255, 255, 255))
P.save("/dev/shm/mi/b5771/b5771_b4r_base.png"); print(P.size)
