"""Reads the corner indexes of the player's fan on the table builder's sheet (the lead's B1237 (4)).

  python3 fan_index_read.py <player_fan_near_film.jpg> <player_fan_near_rough.jpg> <out.json> <out_crops.jpg>

The sheets are the table's (branch agent/blender-table, proofs commit e74faa00, folder
pipeline/look/bench/table_pass37/), read from copies. The third tile (ours at 0.33 rad) is the right-hand
1376 of the film sheet's 3754 columns. The six boxes were placed by eye on the film tile (the five upper-left
indexes, left to right, and the front card's lower-right index); each is 120 px square on the film tile and
the same share of the rough tile. In each box: the share of ink pixels (the dark red of a heart or the
black of a spade) and the share of pixels in the hand's colour band. The band also takes a little of the
pink bottle behind the cards in the rough tier; the film numbers have none of it.
"""
import json
import sys

import numpy as np
from PIL import Image

NAMES = ["7h upper-left", "4h upper-left", "2s upper-left", "3h upper-left", "5h upper-left", "5h lower-right"]
# centres on the film tile, in tile pixels (1376 wide, 972 high)
CENTRES = [(161, 603), (285, 425), (450, 293), (644, 226), (857, 215), (1062, 603)]
HALF = 60
SHEET_W, TILE_W = 3754, 1376


def tile(path):
    im = Image.open(path).convert("RGB")
    w, h = im.size
    x0 = round(w * (SHEET_W - TILE_W) / SHEET_W)
    return im.crop((x0, 0, w, h)), (w - x0) / TILE_W


def read(path):
    t, s = tile(path)
    a = np.asarray(t).astype(int)
    rows = []
    for name, (cx, cy) in zip(NAMES, CENTRES):
        x, y, h = int(cx * s), int(cy * s), int(HALF * s)
        c = a[y - h : y + h, x - h : x + h]
        r, g, b = c[..., 0], c[..., 1], c[..., 2]
        ink = ((r > 90) & (g < 60) & (b < 60)) | ((r < 60) & (g < 60) & (b < 60))
        skin = (r > 185) & (r - g > 55) & (g > 95) & (b > 70) & (r - b > 75)
        rows.append({"index": name, "box": [x - h, y - h, x + h, y + h], "inkShare": round(float(ink.mean()), 4), "handColourShare": round(float(skin.mean()), 4)})
    return t, s, rows


film, _, film_rows = read(sys.argv[1])
rough, rs, rough_rows = read(sys.argv[2])
json.dump({"film": film_rows, "rough": rough_rows}, open(sys.argv[3], "w"), indent=1)
sheet = Image.new("RGB", (6 * 250, 2 * 250), (40, 40, 40))
for row, (t, s) in enumerate(((film, 1.0), (rough, rs))):
    for i, (cx, cy) in enumerate(CENTRES):
        x, y, h = int(cx * s), int(cy * s), int(HALF * s)
        sheet.paste(t.crop((x - h, y - h, x + h, y + h)).resize((240, 240), Image.LANCZOS), (i * 250 + 5, row * 250 + 5))
sheet.save(sys.argv[4], quality=90)
for k, v in (("film", film_rows), ("rough", rough_rows)):
    for e in v:
        print(k, e)
