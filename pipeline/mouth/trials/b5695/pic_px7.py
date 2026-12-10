#!/usr/bin/env python3
"""pic_px7.py <out.png>: the picture of b5695 (c). Left: the 70-degree still lmB_r70 (rough VT95r, the laugh's peak), x 630..677, y 350..389, each px drawn 8 times
its size (nearest, no smoothing); the white frame stands 1 px outside px (654, 362). Right: the 35-degree still lmB_r35, x 618..723, y 338..425, each px drawn
4 times its size (nearest); the white frame stands 1 px outside the block x 671..672, y 364..366. No approved file is used."""
import sys
from PIL import Image, ImageDraw, ImageFont
L = "/dev/shm/mi/lit"; a = Image.open(f"{L}/lmB_r70/vince_rough_cam_laugh.png").convert("RGB"); b = Image.open(f"{L}/lmB_r35/vince_rough_cam_laugh.png").convert("RGB")
ca = a.crop((630, 350, 678, 390)).resize((48 * 8, 40 * 8), Image.NEAREST); cb = b.crop((618, 338, 724, 426)).resize((106 * 4, 88 * 4), Image.NEAREST)
da = ImageDraw.Draw(ca); da.rectangle(((654 - 630) * 8 - 8, (362 - 350) * 8 - 8, (655 - 630) * 8 + 7, (363 - 350) * 8 + 7), outline=(255, 255, 255))
db = ImageDraw.Draw(cb); db.rectangle(((671 - 618) * 4 - 4, (364 - 338) * 4 - 4, (673 - 618) * 4 + 3, (367 - 338) * 4 + 3), outline=(255, 255, 255))
try: f = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
except Exception: f = ImageFont.load_default()
W = 20 + ca.size[0] + 20 + cb.size[0] + 20; H = 20 + max(ca.size[1], cb.size[1]) + 80; s = Image.new("RGB", (W, H), (22, 22, 28)); s.paste(ca, (20, 20)); s.paste(cb, (40 + ca.size[0], 20)); d = ImageDraw.Draw(s); y = 28 + max(ca.size[1], cb.size[1])
# MENDED after the first run (one mend, pushed before the rerun): the first caption line ran off the picture's right edge; the words now stand in three lines. Nothing else is changed.
d.text((20, y), "rough VT95r, the laugh's peak, seat 1's eye.", fill=(210, 210, 210), font=f)
d.text((20, y + 20), "Left: 70 degrees, x 630..677, y 350..389, each px 8 times (nearest); frame 1 px outside px (654, 362).", fill=(210, 210, 210), font=f)
d.text((20, y + 40), "Right: 35 degrees, x 618..723, y 338..425, each px 4 times (nearest); frame 1 px outside the block x 671..672, y 364..366.", fill=(210, 210, 210), font=f)
s.save(sys.argv[1]); print(sys.argv[1], s.size)
