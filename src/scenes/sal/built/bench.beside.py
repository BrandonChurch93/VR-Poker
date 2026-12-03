#!/usr/bin/env python3
# TWO HEADS SIDE BY SIDE AT THE SAME SIZE, BY LETTER (the lead, Dec 2, 2026, 6:27 PM MT). Not for Brandon.
#
#   python3 src/scenes/sal/built/bench.beside.py <out folder> <name> <tile px> <picture>:<top x,y>:<mouth x,y>:<what it is> ...
#
# Each picture is given with two points of its head, in its own pixels: the top of the head and the middle of the
# mouth. Every picture is scaled so that the distance between its two points is the same (the smallest of them:
# no picture is made larger), and cut to a square tile round the point midway between the two. The tiles stand
# side by side, each with a letter and nothing else. <name>.jpg (at most 1568 wide) and <name>.png are the sheet;
# <name>.key.txt, apart, says which letter is which, each picture's two points, its scale and the size it was cut
# from. A picture of references/approved/ is refused: give a copy under out/work/. Numbers only: nothing here says
# how a picture looks.
import math
import os
import sys

from PIL import Image, ImageDraw, ImageFont

out, name, tile = sys.argv[1], sys.argv[2], int(sys.argv[3])
items = []
for word in sys.argv[4:]:
    file, top, mouth, what = word.split(":", 3)
    if "references/approved" in os.path.abspath(file).replace("\\", "/"):
        sys.exit("bench.beside: a picture of references/approved/ is never opened here: give a copy under out/work/")
    items.append({"file": file, "top": [float(v) for v in top.split(",")], "mouth": [float(v) for v in mouth.split(",")], "what": what})
os.makedirs(out, exist_ok=True)
try:
    font = ImageFont.truetype("DejaVuSans-Bold.ttf", 22)
except OSError:
    font = ImageFont.load_default()
for it in items:
    it["span"] = math.dist(it["top"], it["mouth"])
span = min(it["span"] for it in items)
gap = 12
sheet = Image.new("RGB", (len(items) * tile + (len(items) - 1) * gap, tile), (255, 255, 255))
key = [f"{name}: {len(items)} heads side by side, each scaled so that the top of its head and the middle of its mouth are {span:.1f} pixels apart, each cut to {tile} by {tile} round the point midway between the two.", ""]
for i, it in enumerate(items):
    letter = chr(ord("A") + i)
    im = Image.open(it["file"]).convert("RGB")
    scale = span / it["span"]
    small = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS) if scale < 1 else im
    cx = (it["top"][0] + it["mouth"][0]) / 2 * (scale if scale < 1 else 1)
    cy = (it["top"][1] + it["mouth"][1]) / 2 * (scale if scale < 1 else 1)
    box = (round(cx - tile / 2), round(cy - tile / 2), round(cx - tile / 2) + tile, round(cy - tile / 2) + tile)
    cut = small.crop(box)
    sheet.paste(cut, (i * (tile + gap), 0))
    d = ImageDraw.Draw(sheet)
    d.rectangle((i * (tile + gap) + 6, 6, i * (tile + gap) + 34, 36), fill=(0, 0, 0))
    d.text((i * (tile + gap) + 12, 8), letter, fill=(255, 255, 255), font=font)
    key.append(f"{letter}: {it['what']}. File {it['file']} ({im.width} by {im.height}); top of the head at {it['top']}, middle of the mouth at {it['mouth']}, {it['span']:.1f} pixels apart; scaled by {min(scale, 1):.4f}; cut {box}.")
sheet.save(os.path.join(out, f"{name}.png"))
wide = sheet if sheet.width <= 1568 else sheet.resize((1568, round(sheet.height * 1568 / sheet.width)), Image.LANCZOS)
wide.save(os.path.join(out, f"{name}.jpg"), quality=92)
open(os.path.join(out, f"{name}.key.txt"), "w").write("\n".join(key) + "\n")
print(f"bench.beside: {name}.png {sheet.size}, {name}.jpg {wide.size}, {name}.key.txt")
