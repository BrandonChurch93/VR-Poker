#!/usr/bin/env python3
"""farwhy_paint.py <out.png>: B3746 (3), a paint of the dots under each draw: three of Vince's nine dots (580,458 red; 383,497 magenta; 627,635
white) in a 15 by 15 px cell at 12 times, the part mask's still of each draw: as is; the cover that keeps one sample (0.25); the cover that keeps two
(0.5); the other two (0.5i); alpha 1; the piece after the skin; samples 0. The dot's px is ringed."""
import sys, numpy as np
from PIL import Image, ImageDraw
S = '/tmp/mouth-proof/fardots/samp/mask/vince_rough_cam13.3_cover%s.png'; W = '/tmp/mouth-proof/fardots/why/%s/vince_rough_cam13.3_%s.png'
cols = [('as is', S % 'all'), ('cover 0.25', S % '0.25'), ('cover 0.5', S % '0.5'), ('cover 0.5i', S % '0.5i'), ('alpha 1', W % ('mask', 'alpha1')), ('piece after', W % ('maskafter', 'base')), ('samples 0', W % ('mask0', 'samples0'))]
pts = [(580, 458), (383, 497), (627, 635)]; Z = 12; R = 7; c = (2 * R + 1) * Z
out = Image.new('RGB', (len(cols) * (c + 6) + 6, len(pts) * (c + 6) + 26), (20, 20, 20)); d = ImageDraw.Draw(out)
for i, (name, f) in enumerate(cols):
    im = Image.open(f).convert('RGB'); d.text((6 + i * (c + 6) + 4, 6), name, fill=(255, 255, 255))
    for j, (x, y) in enumerate(pts):
        cell = im.crop((x - R, y - R, x + R + 1, y + R + 1)).resize((c, c), Image.NEAREST); x0, y0 = 6 + i * (c + 6), 24 + j * (c + 6); out.paste(cell, (x0, y0))
        d.rectangle((x0 + R * Z - 2, y0 + R * Z - 2, x0 + (R + 1) * Z + 1, y0 + (R + 1) * Z + 1), outline=(255, 230, 40))
out.save(sys.argv[1]); print(sys.argv[1], out.size)
