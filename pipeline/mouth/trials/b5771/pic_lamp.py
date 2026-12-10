#!/usr/bin/env python3
"""pic_lamp.py: a picture of lamp.py's print for the report; reads the two close stills and lamp.out, changes no file but its own png in /dev/shm.
Two panels, each the px x 745..766, y 364..392 of a close still (13.3 degrees, the laugh) at 16 times, NEAREST (no filter): left the carried rough
ad91a0d7 (k5_c13), right VT95r 27ea6640 (lmB_r13). Marks, 1 px lines drawn on the scaled picture: a red box on the 4 px darker on VT95r; a green box
on the 15 lighter px; a white box on the 20 control px; in a box, a filled square in the px's corner where lamp.py's line to the bulb at rest meets
one of the ten triangles on that panel's file (yellow; its side grows with the count of cells, 3 to 9 px)."""
import re, numpy as np
from PIL import Image, ImageDraw
L = "/dev/shm/mi/lit"; X0, X1, Y0, Y1, S = 745, 766, 364, 392, 16; rows = []
for l in open("/dev/shm/mi/b5771/lamp.out"):
    m = re.match(r"\s+(DARKER|lighter \(the streak's\)|plain skin beside) px \((\d+), (\d+)\), 13\.3 degrees.*?cells whose line to the bulb meets one of the ten: VT95r at rest (\d+).*?; carried at rest (\d+)", l)
    if m: rows.append((m.group(1)[0], int(m.group(2)), int(m.group(3)), int(m.group(5)), int(m.group(4))))
assert len(rows) == 39, len(rows); out = Image.new("RGB", ((X1 - X0 + 1) * S * 2 + 8, (Y1 - Y0 + 1) * S), (40, 40, 40))
for pi, f in enumerate(("k5_c13", "lmB_r13")):
    im = Image.open(f"{L}/{f}/vince_rough_cam_laugh.png").convert("RGB").crop((X0, Y0, X1 + 1, Y1 + 1)).resize(((X1 - X0 + 1) * S, (Y1 - Y0 + 1) * S), Image.NEAREST); d = ImageDraw.Draw(im)
    for k, x, y, c, v in rows:
        a, b = (x - X0) * S, (y - Y0) * S; d.rectangle((a, b, a + S - 1, b + S - 1), outline={"D": (255, 0, 0), "l": (0, 220, 0), "p": (255, 255, 255)}[k]); n = (c, v)[pi]
        if n: q = 3 + round(6 * n / 256); d.rectangle((a + 2, b + 2, a + 1 + q, b + 1 + q), fill=(255, 230, 0))
    out.paste(im, (pi * ((X1 - X0 + 1) * S + 8), 0))
out.save("/dev/shm/mi/b5771/b5771_lamp.png"); print(f"pic_lamp.py: {out.size[0]} x {out.size[1]} px, {len(rows)} px marked; carried meets on {sum(1 for r in rows if r[3])} px, VT95r on {sum(1 for r in rows if r[4])} px")
