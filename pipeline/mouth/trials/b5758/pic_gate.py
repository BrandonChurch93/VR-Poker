#!/usr/bin/env python3
"""pic_gate.py: a picture for the report on the gate (U0): the BASE alone (the carried rough ad91a0d7), its widest speech close still in hand
(/dev/shm/mi/lit/k3_c13, 13.3 degrees, seat 1's eye): two boxes of 40 x 30 px about the two patches of r6depth.out, each px drawn 10 times its size, nearest
neighbour, no other filter. No trial's still is in it: none is drawn yet. No draw; reads one still in shared memory; writes one png to shared memory."""
import numpy as np
from PIL import Image, ImageDraw
W0 = np.asarray(Image.open("/dev/shm/mi/lit/k3_c13/vince_rough_cam_aaWidest.png").convert("RGB"))
P = Image.new("RGB", (2 * 400 + 3 * 12, 300 + 34 + 44), (22, 22, 28)); dr = ImageDraw.Draw(P)
dr.text((12, 6), "Rough, the BASE alone (carried rough ad91a0d7), the widest speech, close 13.3 deg, seat 1's eye.", fill=(235, 235, 235)); dr.text((12, 20), "Each px drawn 10x, nearest neighbour, no other filter. No trial's still yet.", fill=(235, 235, 235))
for c, (nm, x, y) in enumerate((("patch 2's box, x 557..596, y 535..564", 557, 535), ("patch 1's box, x 710..749, y 535..564", 710, 535))):
    dr.text((12 + c * 412, 44), nm, fill=(235, 235, 235)); P.paste(Image.fromarray(W0[y:y + 30, x:x + 40]).resize((400, 300), Image.NEAREST), (12 + c * 412, 60))
P.save("/dev/shm/mi/b5758/b5758_gate_base.png"); print(P.size, W0.shape)
