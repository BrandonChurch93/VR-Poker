#!/usr/bin/env python3
# cut_b7244.py (B7244 (3); WORDS_b7244.md pushed first): the ONE look's cuts. Each plain still's cut x 440 to 640, y 480 to 620 at 6 times, nearest,
# with a tick every 20 px; written under /dev/shm/mi/b7244 (unpushed). It counts nothing.
import os
from PIL import Image, ImageDraw
O = '/dev/shm/mi/b7244'; os.makedirs(O, exist_ok=True); x0, y0, x1, y1, k = 440, 480, 640, 620, 6
for nm, f in (('rough', '/dev/shm/mi/b6338/draw/c3_seat.png'), ('film', '/dev/shm/mi/b6338f/draw/c3_seat.png')):
    c = Image.open(f).convert('RGB').crop((x0, y0, x1, y1)).resize(((x1 - x0) * k, (y1 - y0) * k), Image.NEAREST); d = ImageDraw.Draw(c)
    for x in range(x0, x1, 20): d.line([(x - x0) * k, 0, (x - x0) * k, 8], fill=(0, 255, 255)); d.text(((x - x0) * k + 2, 9), str(x), fill=(0, 255, 255))
    for y in range(y0, y1, 20): d.line([0, (y - y0) * k, 8, (y - y0) * k], fill=(0, 255, 255)); d.text((10, (y - y0) * k + 1), str(y), fill=(0, 255, 255))
    c.save(os.path.join(O, f'look_{nm}_c3_seat_x6.png')); print(nm, c.size)
