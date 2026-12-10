#!/usr/bin/env python3
"""pic_b5902.py <tip_f13.png> <car_f13.png> <out.png> (B5902 (3)): one painting of B5872's two close stills cut at x 716..800, y 104..152, x10 NEAREST,
with the boxes of eye_box.out drawn over: the wedge's box (white), the 16 points' box with the row's curves (yellow), the 6 texels' middles (cyan dots).
The numbers are copied from eye_box.out, not computed here."""
import sys, numpy as np
from PIL import Image, ImageDraw
X0, X1, Y0, Y1, K = 716, 800, 104, 152, 10; WEDGE = (738, 784, 119, 134); PTS = (729.2, 767.1, 113.8, 137.9); MID = [(746.0, 133.6), (744.9, 135.1), (754.4, 133.7), (753.1, 134.1), (759.3, 133.9), (759.7, 133.9)]
cw, ch = (X1 - X0 + 1) * K, (Y1 - Y0 + 1) * K; C = Image.new("RGB", (2 * cw + 30, ch + 60), (24, 24, 24)); dr = ImageDraw.Draw(C); px = lambda x, y, ox: (ox + (x - X0) * K, 40 + (y - Y0) * K)
for n, (f, lab) in enumerate(((sys.argv[1], "tip's rough file f7e0655d"), (sys.argv[2], "carried rough 523eaa32"))):
    ox = 10 + n * (cw + 10); C.paste(Image.open(f).convert("RGB").crop((X0, Y0, X1 + 1, Y1 + 1)).resize((cw, ch), Image.NEAREST), (ox, 40)); dr.text((ox, 6), f"{lab}; B5872's close still, x {X0}..{X1}, y {Y0}..{Y1}, x{K} NEAREST", fill=(230, 230, 230))
    dr.text((ox, 22), "white: the wedge's box x 738..784, y 119..134; yellow: the 16 points by sum; cyan: the 6 texels' middles by sum", fill=(230, 230, 230))
    dr.rectangle([px(WEDGE[0], WEDGE[2], ox), px(WEDGE[1] + 1, WEDGE[3] + 1, ox)], outline=(255, 255, 255)); dr.rectangle([px(PTS[0], PTS[2], ox), px(PTS[1], PTS[3], ox)], outline=(255, 220, 0))
    for x, y in MID: c = px(x, y, ox); dr.ellipse([c[0] - 3, c[1] - 3, c[0] + 3, c[1] + 3], outline=(0, 255, 255))
C.save(sys.argv[3]); print(f"painting {sys.argv[3]}: {C.size[0]} x {C.size[1]}")
