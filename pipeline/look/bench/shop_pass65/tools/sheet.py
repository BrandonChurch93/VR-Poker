#!/usr/bin/env python3
# The sheet by lot (B1953, 4): pairs of cuts, one from each tree, side by side in an order drawn by lot per row.
# A row may carry "zoom": its cut is shown that many times larger, each px a square. OUT ending .jpg is saved at q90.
# No cell says which tree it is from. The key goes to key.json beside the sheet and into the mail, not on the sheet.
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
W, WO, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
rows = json.load(open(sys.argv[4]))  # [{name, file, box}]
font = ImageFont.load_default()
cells = []; key = []
for n, r in enumerate(rows, 1):
    a = Image.open(os.path.join(W, r["file"])).convert("RGB").crop(tuple(r["box"]))
    b = Image.open(os.path.join(WO, r["file"])).convert("RGB").crop(tuple(r["box"]))
    if r.get("zoom"):
        z = int(r["zoom"]); a = a.resize((a.width * z, a.height * z), Image.NEAREST); b = b.resize((b.width * z, b.height * z), Image.NEAREST)
    lot = os.urandom(1)[0] & 1
    left, right = (a, b) if lot == 0 else (b, a)
    key.append({"row": n, "what": r["name"], "file": r["file"], "box": r["box"], "left": "with the shade" if lot == 0 else "without", "right": "without" if lot == 0 else "with the shade"})
    cells.append((n, r["name"], left, right))
gap = 16; head = 18
width = max(c[2].width + c[3].width for c in cells) + 3 * gap
height = sum(c[2].height + head + gap for c in cells) + gap
sheet = Image.new("RGB", (width, height), (40, 40, 40))
d = ImageDraw.Draw(sheet); y = gap
for n, name, left, right in cells:
    d.text((gap, y), f"{n}. {name}   (left: {n}a, right: {n}b)", fill=(230, 230, 230), font=font)
    y += head
    sheet.paste(left, (gap, y)); sheet.paste(right, (2 * gap + left.width, y))
    y += left.height + gap
sheet.save(OUT, quality=90) if OUT.lower().endswith(".jpg") else sheet.save(OUT, optimize=True)
json.dump(key, open(os.path.splitext(OUT)[0] + ".key.json", "w"), indent=1)
print(OUT, sheet.size, os.path.getsize(OUT))
