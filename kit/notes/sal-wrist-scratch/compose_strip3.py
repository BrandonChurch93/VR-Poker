# SCRATCH (the lead's B4757 (3)): the strip from the seat. Three pairs of rows, rough then film in each pair: the
# guard as today, the least lift, the table begun on step 5; columns: the fold's steps 4 to 11 (variant 1). Each
# cell is the same 240 by 180 px of the 1280 by 720 still, from (620, 290), enlarged 2 times with nearest (no
# smoothing). python3 compose_strip3.py OUT.png
import sys
from PIL import Image, ImageDraw, ImageFont
X, Y, CW, CH, S = 620, 290, 240, 180, 2
STEPS = [4, 5, 6, 7, 8, 9, 10, 11]
WAYS = [("today", "guard as today"), ("least", "least lift"), ("rise", "table from 5")]
ROWS = [(t, w, lab) for (w, lab) in WAYS for t in ("rough", "film")]
LEFT, TOP, GAP = 180, 44, 4
font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 20)
W = LEFT + len(STEPS) * (CW * S + GAP)
H = TOP + len(ROWS) * (CH * S + GAP)
sheet = Image.new("RGB", (W, H), (24, 24, 24))
d = ImageDraw.Draw(sheet)
for c, s in enumerate(STEPS):
    d.text((LEFT + c * (CW * S + GAP) + 8, 10), f"fold variant 1, step {s}", fill=(235, 235, 235), font=font)
for r, (tier, way, lab) in enumerate(ROWS):
    y = TOP + r * (CH * S + GAP)
    d.text((8, y + 8), tier, fill=(235, 235, 235), font=font)
    d.text((8, y + 36), lab, fill=(235, 235, 235), font=font)
    for c, s in enumerate(STEPS):
        im = Image.open(f"/tmp/zz/strip3/{tier}.step{s}.{way}.png").convert("RGB")
        assert im.size == (1280, 720), im.size
        cell = im.crop((X, Y, X + CW, Y + CH)).resize((CW * S, CH * S), Image.NEAREST)
        sheet.paste(cell, (LEFT + c * (CW * S + GAP), y))
sheet.save(sys.argv[1], optimize=True)
print(sheet.size)
