# spot_b6554.py: reads, no draw. The light cell seen unboxed in the picture's three panels, and (502, 562).
import glob, os
from PIL import Image
D = "/dev/shm/mi/b6374/draw/"
plain = Image.open(D + "c3_seat_l20.png").convert("RGB")
W = [(x, y) for y in range(524, 529) for x in range(528, 533)]
print("spot_b6554.py | plain, x 528..532 by y 524..528:")
for y in range(524, 529):
    print("spot_b6554.py |  y", y, [plain.getpixel((x, y)) for x in range(528, 533)])
for f in sorted(glob.glob(D + "c3_seat_l20.*.png")):
    im = Image.open(f).convert("RGB")
    ch = [(p, plain.getpixel(p), im.getpixel(p)) for p in W + [(502, 562)] if im.getpixel(p) != plain.getpixel(p)]
    print("spot_b6554.py |", os.path.basename(f), "cells of the window or (502, 562) that differ from plain:", ch)
