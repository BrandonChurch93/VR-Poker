#!/usr/bin/env python3
"""pic_c4.py (WORDS_c4.md; pushed before its run): the picture of rough102.out. Each patch's 40 x 28 px box (patch 1 x 710..749, y 534..561; patch 2 x 557..596,
y 535..562), each px 8 times its size, nearest, no smoothing: today's still (VT95r), VT98r's still as drawn, and (iii)'s FORECAST BY FILES (not a draw: VT98r's
still's px scaled in linear light). No draw, no build, no bar."""
import os
D = os.path.dirname(os.path.abspath(__file__)); exec(open(f"{D}/rough102.py").read())
from PIL import Image, ImageDraw
OUT = "/dev/shm/mi/vt101/b5675_c4_rough.png"; k = 8; im = Image.new("RGB", (3 * 320 + 48, 2 * (224 + 30) + 10), (22, 22, 28)); dr = ImageDraw.Draw(im)
for r, (nm, xa, ya) in enumerate((("patch 1", 710, 534), ("patch 2", 557, 535))):
    for i, (tg, Fb) in enumerate((("today VT95r (a draw)", B0), ("VT98r [30,7,6] (a draw)", B1), ("FORECAST by files, NOT a draw", F2))):
        x, y = 12 + i * 332, 22 + r * 254; dr.text((x, y - 14), f"{nm}: {tg}", fill=(235, 235, 235)); im.paste(Image.fromarray(Fb[ya - box[1]:ya - box[1] + 28, xa - box[0]:xa - box[0] + 40].astype("u1")).resize((40 * k, 28 * k), Image.NEAREST), (x, y))
im.save(OUT); print(f"the picture {OUT}: {im.size[0]} x {im.size[1]} px, {os.path.getsize(OUT)} B; rough, the widest speech close; each patch's 40 x 28 px box, each px 8 times its size (nearest, no smoothing); left today's still, middle VT98r's still, right (iii)'s forecast by files (not a draw)")
