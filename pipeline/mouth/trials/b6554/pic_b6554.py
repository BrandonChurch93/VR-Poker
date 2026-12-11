#!/usr/bin/env python3
# pic_b6554.py (B6554 (5)): one picture for the lead's status from stills already held (b6374's draw of record; no new draw): a cut about the two
# px of c3 at 8 times, nearest neighbour: the plain still, the lining painted, the lower teeth painted; the two px boxed. Writes one png in shared memory.
import hashlib
from PIL import Image, ImageDraw, ImageFont
D = "/dev/shm/mi/b6374/draw"; OUT = "/dev/shm/mi/b6554/pic/b6554_c3_two_px.png"; K = 8; X0, Y0, X1, Y1 = 485, 517, 540, 566; PXS = [(497, 527), (528, 556)]
PAN = [("c3_seat_l20.png", "plain"), ("c3_seat_l20.part5.png", "lining painted flat green"), ("c3_seat_l20.part2.png", "lower teeth painted flat green")]
font = lambda s: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", s); F1, F2 = font(19), font(16)
w, h = (X1 - X0 + 1) * K, (Y1 - Y0 + 1) * K; gap = 16; top = 92; bot = 62; Wd = 3 * w + 4 * gap; Hd = top + h + bot
im = Image.new("RGB", (Wd, Hd), (24, 24, 24)); dr = ImageDraw.Draw(im)
dr.text((gap, 10), "Vince, his laugh on line C6.21 at its widest (frame 46, tick 92, jawOpen 0.355). Rough tier. Cell c3: the seat's eye 0.20 m to the left, 70 degrees.", font=F1, fill=(240, 240, 240))
dr.text((gap, 38), f"Cut x {X0} to {X1}, y {Y0} to {Y1} of the 1080 x 1080 stills of the draw of record (b6374), 8 times, nearest neighbour. Nothing else scaled or changed.", font=F2, fill=(210, 210, 210))
dr.text((gap, 62), "Boxed in white: px (497, 527), upper left, which the lining paint gives; px (528, 556), lower right, which the lower teeth paint gives.", font=F2, fill=(210, 210, 210))
for i, (name, lab) in enumerate(PAN):
    a = Image.open(f"{D}/{name}").convert("RGB"); sha = hashlib.sha256(open(f"{D}/{name}", "rb").read()).hexdigest()[:8]
    cut = a.crop((X0, Y0, X1 + 1, Y1 + 1)).resize((w, h), Image.NEAREST); ox = gap + i * (w + gap); im.paste(cut, (ox, top))
    for (x, y) in PXS:
        bx, by = ox + (x - X0) * K, top + (y - Y0) * K; dr.rectangle((bx - 2, by - 2, bx + K + 1, by + K + 1), outline=(255, 255, 255), width=2)
        p = a.getpixel((x, y)); print(f"pic_b6554.py | {name} ({sha}) px ({x}, {y}) = {p}")
    dr.text((ox, top + h + 8), lab, font=F2, fill=(240, 240, 240)); dr.text((ox, top + h + 30), f"{name}, sha256 {sha}", font=F2, fill=(200, 200, 200))
im.save(OUT, optimize=True); b = open(OUT, "rb").read(); print(f"pic_b6554.py | written {OUT}: {im.size[0]} x {im.size[1]}, {len(b):,} B, sha256 {hashlib.sha256(b).hexdigest()}")
