#!/usr/bin/env python3
"""pic_edge102.py: a picture of edge102.py's print. Reads the still v102B_f13 (VT102f, film, the widest speech, close) and edge102.out; writes one
png to /dev/shm. The px x 640..662, y 496..508 of the still, each px 28 times, NEAREST (no filter). A 1 px box drawn on the scaled picture: red on
the two px of (T2s), white on the other edge px edge102.py printed that lie in the crop."""
import re
from PIL import Image, ImageDraw
X0, Y0, X1, Y1, S = 640, 496, 662, 508, 28; im = Image.open("/dev/shm/mi/lit/v102B_f13/vince_film_cam_aaWidest.png").convert("RGB").crop((X0, Y0, X1 + 1, Y1 + 1)).resize(((X1 - X0 + 1) * S, (Y1 - Y0 + 1) * S), Image.NEAREST); d = ImageDraw.Draw(im); n = [0, 0]
for l in open("/dev/shm/mi/b5778/edge102.out"):
    m = re.match(r"\s+(THE PX|edge px) \((\d+), (\d+)\): \[", l)
    if m and X0 <= int(m.group(2)) <= X1 and Y0 <= int(m.group(3)) <= Y1:
        a, b = (int(m.group(2)) - X0) * S, (int(m.group(3)) - Y0) * S; two = m.group(1) == "THE PX"; n[two] += 1; d.rectangle((a, b, a + S - 1, b + S - 1), outline=(255, 0, 0) if two else (255, 255, 255))
im.save("/dev/shm/mi/b5778/b5778_t2s_edge.png"); print(f"pic_edge102.py: {im.size[0]} x {im.size[1]} px; boxes: red {n[1]}, white {n[0]}")
