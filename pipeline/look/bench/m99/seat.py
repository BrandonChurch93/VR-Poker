"""One picture from the seat at the player's own size: two trees side by side, both tiers.

python3 pipeline/look/bench/m99/seat.py <dir of A> <dir of B> <out stem> "<line for the label>"
Each dir holds rough/base.on.v1.png and film/base.on.v1.png (or <dir>-rough, <dir>-film).
Writes <stem>.png (the stills pasted as they were drawn: not cut, not scaled) and
<stem>.jpg (that picture scaled to 1568 wide, and its label says so). The letters' key is kept apart.
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

a, b, stem, line = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
GAP, TOP = 16, 150


def font(size):
    for f in ("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",):
        if Path(f).exists():
            return ImageFont.truetype(f, size)
    return ImageFont.load_default()


def still(d, tier):
    return Image.open(f"{d}-{tier}/base.on.v1.png").convert("RGB")


cells = [[still(a, "rough"), still(b, "rough")], [still(a, "film"), still(b, "film")]]
w, h = cells[0][0].size
assert all(c.size == (w, h) for row in cells for c in row), "the stills differ in size"
sheet = Image.new("RGB", (2 * w + 3 * GAP, 2 * (h + TOP) + GAP), (20, 20, 20))
d = ImageDraw.Draw(sheet)
for r, tier in enumerate(("rough", "film")):
    for c, letter in enumerate("AB"):
        x, y = GAP + c * (w + GAP), r * (h + TOP)
        d.text((x, y + 12), f"{letter}  {tier}  {w}x{h}, as drawn: not cut, not scaled", fill=(240, 240, 240), font=font(56))
        d.text((x, y + 84), line, fill=(200, 200, 200), font=font(44))
        sheet.paste(cells[r][c], (x, y + TOP))
sheet.save(stem + ".png")
k = 1568 / sheet.width
small = sheet.resize((1568, round(sheet.height * k)), Image.LANCZOS)
out = Image.new("RGB", (1568, small.height + 44), (20, 20, 20))
out.paste(small, (0, 44))
ImageDraw.Draw(out).text((8, 8), f"SCALED COPY: {k:.3f} of the PNG's size ({sheet.width}x{sheet.height}). The size the player sees is in the PNG only.  A left, B right; rough above, film below.", fill=(255, 220, 120), font=font(17))
out.save(stem + ".jpg", quality=88)
print(sheet.size, out.size)
