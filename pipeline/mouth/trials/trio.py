#!/usr/bin/env python3
"""trio.py <out.png> <stills root> <kind> [<kind> ...]: B3978 (2), a picture for the lead (drawn cells alone, no copy in it): for each tier a row of the
close cell's mouth (box 390,475,870,725 of the seat6 still, 2 times) and a row of the seat cell's mouth (box 490,508,700,643, 4 times), one column a kind,
each column titled with the kind's label (kind=label) and nothing else."""
import sys
from PIL import Image, ImageDraw, ImageFont
out, root = sys.argv[1:3]; kinds = [k.split('=') for k in sys.argv[3:]]
try: f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 20)
except Exception: f = ImageFont.load_default()
rows = [(t, s, b, z) for t in ('film', 'rough') for s, b, z in (('seat6', (390, 475, 870, 725), 2), ('seat', (490, 508, 700, 643), 4))]
cw = max((b[2] - b[0]) * z for _, _, b, z in rows) + 10; hs = [(b[3] - b[1]) * z + 34 for _, _, b, z in rows]
im = Image.new('RGB', (cw * len(kinds) + 10, sum(hs) + 10), (24, 24, 24)); d = ImageDraw.Draw(im); y = 5
for (t, s, b, z), h in zip(rows, hs):
    for i, (k, lab) in enumerate(kinds):
        c = Image.open(f"{root}/{k}/sal_{t}_{s}_F1.03_f124.png").convert('RGB').crop(b); c = c.resize((c.width * z, c.height * z), Image.LANCZOS)
        d.text((5 + i * cw, y), f"{lab}, {t}, {'close' if s == 'seat6' else 'seat'} cell", fill=(230, 230, 230), font=f); im.paste(c, (5 + i * cw, y + 28))
    y += h
im.save(out); print(out, im.size)
