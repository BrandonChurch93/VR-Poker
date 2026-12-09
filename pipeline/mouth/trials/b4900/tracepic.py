#!/usr/bin/env python3
"""tracepic.py <out png>: B4900 (3), the picture of the trace. Per view (from the seat at 8x, 26.3 degrees at 4x, nearest px) a row of four cells:
file 1 lit, file 1 flat part colours, file 2 lit, file 2 flat part colours; the crop is the box darkcmp.py prints. A thin white frame marks the px
darkcmp.py and specks.py name (dark in one file alone; lone dark px at the lower row)."""
import sys
from PIL import Image, ImageDraw
V = '/tmp/mouth-proof/vparts'
rows = [('from the seat, 8x', 'seat1', (489, 531, 568, 577), 8, [(503, 555, 511, 560), (500, 553, 501, 554), (497, 551, 497, 551), (541, 560, 541, 560)]),
        ('26.3 degrees, 4x', 'seat', (410, 536, 601, 629), 4, [(415, 577, 456, 604), (412, 575, 413, 576), (491, 606, 491, 606)])]
cells = []; W = 0
for words, v, box, s, marks in rows:
    r = []
    for lab, d in (('file 1 (16b7725d, over the head\'s trial rough)', 'vre_t'), ('file 2 (410213fe, over pair x)', 'vre_x')):
        for kind, suf in (('lit', ''), ('flat part colours', '.parts')):
            im = Image.open(f'{V}/{d}/vince_rough_{v}_laugh{suf}.png').convert('RGB').crop(box); im = im.resize((im.width * s, im.height * s), Image.NEAREST); dr = ImageDraw.Draw(im)
            for x0, y0, x1, y1 in marks: dr.rectangle([(x0 - box[0]) * s - 2, (y0 - box[1]) * s - 2, (x1 + 1 - box[0]) * s + 1, (y1 + 1 - box[1]) * s + 1], outline=(255, 255, 255))
            r.append((f'{lab}, {kind}', im))
    cells.append((words, r)); W = max(W, sum(c[1].width for c in r) + 8 * 5)
H = sum(max(c[1].height for c in r) + 44 for _, r in cells) + 30
out = Image.new('RGB', (W, H), (24, 24, 24)); dr = ImageDraw.Draw(out); y = 6
for words, r in cells:
    dr.text((8, y), f"Vince, rough, the laugh's peak, {words}; white frames: px dark in file 1 alone, and the lone dark px at the lower row", fill=(235, 235, 235)); y += 16; x = 8
    for lab, im in r:
        dr.text((x, y), lab, fill=(200, 200, 200)); out.paste(im, (x, y + 14)); x += im.width + 8
    y += max(c[1].height for c in r) + 28
dr.text((8, H - 16), 'parts: skin (208,191,191), upper row (255,15,19), lower row (156,221,86), tongue (242,219,102), gums (255,39,221), hollow (239,219,219)', fill=(200, 200, 200))
out.save(sys.argv[1]); print(out.size)
