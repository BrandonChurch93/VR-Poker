#!/usr/bin/env python3
"""pic_c1.py (WORDS_c1.md; pushed before its run): the picture of seat100.py's read. It runs seat100.py's own code again (the same prints) and lays three panels of
the box x 598..662, y 354..378 from the seat, each px 12 times its size, nearest, no smoothing: today's still (VT96f), the trial VT99f's still, and the FORECAST
for VT100f, which is a made picture and not a draw; under each the same with the rule's pale px boxed. No draw, no build, no bar."""
import os, numpy as np
from PIL import Image, ImageDraw
D = os.path.dirname(os.path.abspath(__file__)); exec(open(f"{D}/seat100.py").read())
OUT = "/dev/shm/mi/vt100/b5675_c1_seat.png"; xa, ya, xb, yb, k = 598, 354, 662, 378, 12; bx = a96.box
def pan(F, mark):
    c = np.clip(np.rint(F[ya - bx[1]:yb - bx[1] + 1, xa - bx[0]:xb - bx[0] + 1]), 0, 255).astype(np.uint8); im = Image.fromarray(c).resize(((xb - xa + 1) * k, (yb - ya + 1) * k), Image.NEAREST)
    if mark is not None:
        dr = ImageDraw.Draw(im)
        for y, x in zip(*np.where(mark)): dr.rectangle([(x + bx[0] - xa) * k - 1, (y + bx[1] - ya) * k - 1, (x + bx[0] - xa + 1) * k, (y + bx[1] - ya + 1) * k], outline=(0, 255, 255))
    return im
rows = [("today VT96f, the still lmB_f70", a96.F, m96), ("the trial VT99f, its still v99B_f70", a99.F, m99), ("FORECAST for VT100f (made by files from VT99f's still; NOT a draw)", F100, m100)]
w = (xb - xa + 1) * k; h = (yb - ya + 1) * k; out = Image.new("RGB", (2 * w + 36, 3 * (h + 26) + 12), (22, 22, 28)); dr = ImageDraw.Draw(out)
for i, (nm, F, m) in enumerate(rows):
    y = 22 + i * (h + 26); out.paste(pan(F, None), (12, y)); out.paste(pan(F, m), (24 + w, y)); dr.text((12, y - 14), nm + "; x 598..662, y 354..378, each px 12 times, nearest; bare", fill=(235, 235, 235)); dr.text((24 + w, y - 14), "the same, rule (P3s)'s pale px boxed", fill=(235, 235, 235))
out.save(OUT); print(f"the picture {OUT}: {out.width} x {out.height} px, {os.path.getsize(OUT)} B")
