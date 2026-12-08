# named_strip.py <out.png> <name=png[@box]>... per row "tier:"; draws named columns at full size (no px copied larger). Rows split by '--'.
import sys
from PIL import Image, ImageDraw, ImageFont
out = sys.argv[1]; rows = [[]]
for a in sys.argv[2:]:
    if a == '--': rows.append([])
    else: rows[-1].append(a)
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14)
cells = []
for r in rows:
    label = r[0]; cs = []
    for a in r[1:]:
        nm, rest = a.split('=', 1); p, box = rest.split('@'); b = tuple(map(int, box.split(',')))
        cs.append((nm, Image.open(p).convert('RGB').crop(b)))
    cells.append((label, cs))
cw = max(c.size[0] for _, cs in cells for _, c in cs); ch = max(c.size[1] for _, cs in cells for _, c in cs); n = max(len(cs) for _, cs in cells)
W = 70 + n * (cw + 10); H = len(cells) * (ch + 34) + 10
im = Image.new('RGB', (W, H), (245, 245, 245)); d = ImageDraw.Draw(im)
for i, (label, cs) in enumerate(cells):
    y = 10 + i * (ch + 34); d.text((6, y + 24 + ch // 2), label, fill=(0, 0, 0), font=font)
    for j, (nm, c) in enumerate(cs):
        x = 70 + j * (cw + 10); d.text((x, y), nm, fill=(0, 0, 0), font=font); im.paste(c, (x, y + 22))
im.save(out); print(out, im.size)
