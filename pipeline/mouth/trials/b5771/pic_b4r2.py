#!/usr/bin/env python3
"""pic_b4r2.py: a picture for the lead alone of b4read.out (no reader's sheet; the kinds are named on it): the laugh's peak, the carried rough ad91a0d7
(stills k5_c13, k5_c70) beside VT95r 27ea6640 (lmB_r13, lmB_r70), both drawn on tree b581e6db. Four cells: close (13.3 degrees) x 739..774, y 360..395
(36 x 36 px), each px 10 times; from the seat (70 degrees) x 648..671, y 351..374 (24 x 24 px), each px 15 times; nearest neighbour, no other filter;
no px marked. No draw; reads four stills; writes one png to shared memory; counts nothing."""
import numpy as np
from PIL import Image, ImageDraw
L = "/dev/shm/mi/lit"; im = lambda d: np.asarray(Image.open(f"{L}/{d}/vince_rough_cam_laugh.png").convert("RGB"))
cells = (("close: carried rough ad91a0d7", im("k5_c13")[360:396, 739:775]), ("close: VT95r 27ea6640", im("lmB_r13")[360:396, 739:775]), ("seat: carried rough ad91a0d7", im("k5_c70")[351:375, 648:672]), ("seat: VT95r 27ea6640", im("lmB_r70")[351:375, 648:672]))
P = Image.new("RGB", (4 * 360 + 5 * 12, 360 + 64), (22, 22, 28)); dr = ImageDraw.Draw(P)
dr.text((12, 6), "Rough, the laugh's peak, seat 1's eye, tree b581e6db. Nearest neighbour, no other filter, no px marked. For the lead alone; no reader's sheet.", fill=(235, 235, 235))
dr.text((12, 22), "close (13.3 deg): x 739..774, y 360..395, each px 10x.   seat (70 deg): x 648..671, y 351..374, each px 15x.", fill=(235, 235, 235))
for i, (t, c) in enumerate(cells):
    x = 12 + i * 372; dr.text((x, 42), t, fill=(235, 235, 235)); P.paste(Image.fromarray(c).resize((360, 360), Image.NEAREST), (x, 58))
P.save("/dev/shm/mi/b5771/b5771_b4r_pair.png"); print(P.size)
