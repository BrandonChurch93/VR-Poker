#!/usr/bin/env python3
"""pic_step102.py: a picture of step102.py's read. The stills v101B_f13 (the base VT101f, left) and v102B_f13 (VT102f, right), film, the widest
speech, close: the px x 580..601, y 546..565, each px 20 times, NEAREST (no filter), a 12 px dark gap between the two. On each a white 1 px box on
the EDGE px (the lowest tongue px with a gums px straight below) of each column, read from step102.out; no other mark."""
import re
from PIL import Image, ImageDraw
X0, Y0, X1, Y1, S = 580, 546, 601, 565, 20; W, H = (X1 - X0 + 1) * S, (Y1 - Y0 + 1) * S; P = Image.new("RGB", (2 * W + 12, H), (22, 22, 28)); d = ImageDraw.Draw(P); t = open("/dev/shm/mi/b5778/step102.out").read(); n = []
xs = [int(q) for q in re.search(r"x     : ([\d ]+)", t).group(1).split()]
for c, (nm, still) in enumerate((("VT101f", "v101B_f13"), ("VT102f", "v102B_f13"))):
    P.paste(Image.open(f"/dev/shm/mi/lit/{still}/vince_film_cam_aaWidest.png").convert("RGB").crop((X0, Y0, X1 + 1, Y1 + 1)).resize((W, H), Image.NEAREST), (c * (W + 12), 0)); k = 0
    for x, y in zip(xs, re.search(nm + r" edge y: ([\d. ]+)", t).group(1).split()):
        if y != "." and X0 <= x <= X1 and Y0 <= int(y) <= Y1: a, b = c * (W + 12) + (x - X0) * S, (int(y) - Y0) * S; d.rectangle((a, b, a + S - 1, b + S - 1), outline=(255, 255, 255)); k += 1
    n.append(k)
P.save("/dev/shm/mi/b5778/b5778_step.png"); print(f"pic_step102.py: {P.size[0]} x {P.size[1]} px; white boxes: VT101f {n[0]}, VT102f {n[1]}")
