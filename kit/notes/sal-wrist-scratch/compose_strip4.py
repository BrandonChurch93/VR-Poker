# SCRATCH (the lead's B4807 (4) and (5)): the strip from the seat, steps 6 to 13 (12 and 13: the first two steps of
# the idle that follows the fold), fold variant 1. Two pairs of rows, rough then film: the guard as today above,
# the fourth way's table below in each tier. Each cell is the same 240 by 180 px of the 1280 by 720 still, from
# (620, 290), enlarged 2 times with nearest (no smoothing). python3 compose_strip4.py OUT.png
import sys
from PIL import Image, ImageDraw, ImageFont
X, Y, CW, CH, S = 620, 290, 240, 180, 2
STEPS = [6, 7, 8, 9, 10, 11, 12, 13]
ROWS = [("rough", "today", "guard as today"), ("rough", "move", "table and move"), ("film", "today", "guard as today"), ("film", "move", "table and move")]
LEFT, TOP, GAP = 180, 44, 4
font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 20)
W = LEFT + len(STEPS) * (CW * S + GAP)
H = TOP + len(ROWS) * (CH * S + GAP)
sheet = Image.new("RGB", (W, H), (24, 24, 24))
d = ImageDraw.Draw(sheet)
for c, s in enumerate(STEPS):
    d.text((LEFT + c * (CW * S + GAP) + 8, 10), f"fold variant 1, step {s}" if s < 12 else f"idle after it, step {s}", fill=(235, 235, 235), font=font)
for r, (tier, way, lab) in enumerate(ROWS):
    y = TOP + r * (CH * S + GAP)
    d.text((8, y + 8), tier, fill=(235, 235, 235), font=font)
    d.text((8, y + 36), lab, fill=(235, 235, 235), font=font)
    for c, s in enumerate(STEPS):
        im = Image.open(f"/tmp/zz/strip4/{tier}.step{s}.{way}.png").convert("RGB")
        assert im.size == (1280, 720), im.size
        cell = im.crop((X, Y, X + CW, Y + CH)).resize((CW * S, CH * S), Image.NEAREST)
        sheet.paste(cell, (LEFT + c * (CW * S + GAP), y))
sheet.save(sys.argv[1], optimize=True)
print(sheet.size)
