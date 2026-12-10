#!/usr/bin/env python3
"""pic_reach.py: a DIAGRAM of RESULT_reach.md, seen from above (x across, z down the picture; heights are not shown), 400 px a metre. Not a still.
Grey ring: the table's rim (config seat.tableDiameterM 1.2, about the room's origin). White square: the code's seat eye (0, 1.20, 0.90), the eye's
one place on the page; the two white lines from it: the mouse's turn, 60 degrees to either side of the way to the table's middle. Yellow: the
camera of my draws and lays (0, 1.25, 0.898); it lies 2 mm from the white square in this view and 50 mm above it. Red dots: the eyes of eyes102.py
and line102.py to the left (0.05, 0.10, 0.15, 0.20 m); blue: to the right 0.20 m; green: 0.30 m toward the aim. Pink cross: the aim (-0.859, 1.23, 0)."""
import math, numpy as np
from PIL import Image, ImageDraw
k = 400; X0, Z0, X1, Z1 = -1.15, -0.75, 0.75, 1.25; im = Image.new("RGB", (int((X1 - X0) * k), int((Z1 - Z0) * k)), (22, 22, 28)); d = ImageDraw.Draw(im); P = lambda x, z: ((x - X0) * k, (z - Z0) * k)
a, b = P(-0.6, -0.6), P(0.6, 0.6); d.ellipse((a[0], a[1], b[0], b[1]), outline=(120, 120, 120), width=2)
E0 = np.array([0, 1.25, 0.898]); AIM = np.array([-0.859, 1.23, 0.0]); F = AIM - E0; F /= np.linalg.norm(F); R = np.cross(F, [0, 1, 0]); R /= np.linalg.norm(R); C = (0.0, 0.90)
for s in (-1, 1): t = math.radians(60 * s); d.line([P(*C), P(C[0] + 1.0 * math.sin(t), C[1] - 1.0 * math.cos(t))], fill=(255, 255, 255), width=1)
dot = lambda p, col, r=4: d.ellipse((P(p[0], p[2])[0] - r, P(p[0], p[2])[1] - r, P(p[0], p[2])[0] + r, P(p[0], p[2])[1] + r), fill=col)
for m in (0.05, 0.10, 0.15, 0.20): dot(E0 - m * R, (230, 60, 60))
dot(E0 + 0.20 * R, (70, 130, 255)); dot(E0 + 0.30 * F, (70, 200, 90)); dot(E0, (255, 230, 60), 5); c = P(*C); d.rectangle((c[0] - 3, c[1] - 3, c[0] + 3, c[1] + 3), outline=(255, 255, 255))
q = P(AIM[0], AIM[2]); d.line((q[0] - 7, q[1], q[0] + 7, q[1]), fill=(255, 130, 180), width=2); d.line((q[0], q[1] - 7, q[0], q[1] + 7), fill=(255, 130, 180), width=2)
im.save("/dev/shm/mi/b5796_reach.png"); print(f"pic_reach.py: {im.size[0]} x {im.size[1]} px, 400 px a metre, seen from above")
