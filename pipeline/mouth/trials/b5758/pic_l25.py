#!/usr/bin/env python3
"""pic_l25.py: a picture for the report on l25depth.out: the BASE alone (the carried rough ad91a0d7), the laugh's peak close still k5_c13 (13.3 degrees, seat
1's eye): LEFT the box x 560..719, y 400..489 (160 x 90 px) each px drawn 4 times its size; RIGHT the box x 646..685, y 438..467 (40 x 30 px) each px drawn
10 times; nearest neighbour both, no other filter. A white frame on the left marks the right box. No draw; reads one still; writes one png to shared memory."""
import numpy as np
from PIL import Image, ImageDraw
W0 = np.asarray(Image.open("/dev/shm/mi/lit/k5_c13/vince_rough_cam_laugh.png").convert("RGB"))
P = Image.new("RGB", (640 + 400 + 3 * 12, 360 + 60), (22, 22, 28)); dr = ImageDraw.Draw(P)
dr.text((12, 6), "Rough, the BASE alone (carried rough ad91a0d7), the laugh's peak, close 13.3 deg, seat 1's eye. Nearest neighbour, no other filter.", fill=(235, 235, 235))
dr.text((12, 26), "LEFT x 560..719, y 400..489, each px 4x (white frame = the right box)", fill=(235, 235, 235)); dr.text((664, 26), "RIGHT x 646..685, y 438..467, each px 10x", fill=(235, 235, 235))
P.paste(Image.fromarray(W0[400:490, 560:720]).resize((640, 360), Image.NEAREST), (12, 48)); P.paste(Image.fromarray(W0[438:468, 646:686]).resize((400, 300), Image.NEAREST), (664, 48))
dr.rectangle((12 + (646 - 560) * 4 - 1, 48 + (438 - 400) * 4 - 1, 12 + (686 - 560) * 4, 48 + (468 - 400) * 4), outline=(255, 255, 255))
P.save("/dev/shm/mi/b5758/b5758_l25_base.png"); print(P.size)
