#!/usr/bin/env python3
"""pic_pale3.py <out.png> (b5700/WORDS_2b.md): for the lead: the mouth's corner of the first still lmB_r70 (x 644..664, y 352..372) at the left and of the one
draw k2_r70t, the aim turned one px (x 645..665, y 352..372) at the right; each px 20 times, nearest, no smoothing. Nothing drawn over the px; a tick outside
each crop's edge marks the column and the row of the pale px.
One mend after the first run (the right label ran off the edge): the label is on three lines and the canvas 16 px taller. No px of a crop is changed."""
import sys
from PIL import Image, ImageDraw, ImageFont
LIT = '/dev/shm/mi/lit'; FN = 'vince_rough_cam_laugh.png'; K = 20; N = 21
try: f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
except Exception: f = ImageFont.load_default()
out = Image.new('RGB', (30 + N * K + 30 + N * K + 30, 30 + N * K + 64), (22, 22, 28)); d = ImageDraw.Draw(out)
for i, (lab, x0, px, l1, l2) in enumerate((('lmB_r70', 644, 654, "the first still, x 644..664, y 352..372", "the pale px (654, 362) at the ticks"), ('k2_r70t', 645, 655, "the aim turned one px, x 645..665, y 352..372", "the place one px over, (655, 362), at the ticks"))):
    im = Image.open(f'{LIT}/{lab}/{FN}').convert('RGB').crop((x0, 352, x0 + N, 352 + N)).resize((N * K, N * K), Image.NEAREST); x = 30 + i * (N * K + 30); y = 30; out.paste(im, (x, y))
    cx = x + (px - x0) * K + K // 2; cy = y + (362 - 352) * K + K // 2; d.line((cx, y - 10, cx, y - 2), fill=(230, 230, 230), width=2); d.line((x - 10, cy, x - 2, cy), fill=(230, 230, 230), width=2)
    d.text((x, y + N * K + 6), f"{lab}: {l1}", fill=(210, 210, 210), font=f); d.text((x, y + N * K + 23), l2, fill=(210, 210, 210), font=f); d.text((x, y + N * K + 40), "each px 20 times (nearest)", fill=(210, 210, 210), font=f)
out.save(sys.argv[1]); print(sys.argv[1], out.size)
