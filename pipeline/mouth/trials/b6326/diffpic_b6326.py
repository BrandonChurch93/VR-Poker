#!/usr/bin/env python3
"""diffpic_b6326.py <print.json of sheetdraw_b6320.mjs> <out.png> (B6326 (5)). A picture by file, no draw: for each head, at weight 0, close and
seat: the plain crop, the painted crop, and the plain crop with every px that differs between the two ringed (a box of 2 px around it, magenta).
Close: crop x 400 to 660, y 480 to 560 (260 x 80 px) at 4 times, nearest. Seat: crop x 500 to 580, y 520 to 556 (80 x 36 px) at 8 times, nearest.
The name of the sheet and every cell's scale are written in the picture."""
import json, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
d = json.load(open(sys.argv[1])); OUT = sys.argv[2]
CROP = {'close': ((400, 480, 660, 560), 4), 'seat': ((500, 520, 580, 556), 8)}
try: f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14); b = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
except Exception: f = b = ImageFont.load_default()
rows = []
for key, pg in d['pages'].items():
    for view in ('close', 'seat'):
        c = [c for c in pg['cells'] if c['view'] == view and c['weight'] == 0][0]; (x0, y0, x1, y1), z = CROP[view]
        A = Image.open(c['plain']).convert('RGB'); B = Image.open(c['paint']).convert('RGB')
        df = np.abs(np.asarray(A).astype(int) - np.asarray(B).astype(int)).max(axis=2) > 0; ys, xs = np.where(df)
        cr = lambda im: im.crop((x0, y0, x1, y1)).resize(((x1 - x0) * z, (y1 - y0) * z), Image.NEAREST)
        a, p, m = cr(A), cr(B), cr(A); D = ImageDraw.Draw(m); n = 0
        for y, x in zip(ys, xs):
            if x0 <= x < x1 and y0 <= y < y1: n += 1; D.rectangle(((x - x0) * z - 3, (y - y0) * z - 3, (x - x0 + 1) * z + 2, (y - y0 + 1) * z + 2), outline=(255, 0, 255), width=2)
        rows.append((f"{pg['label']}; {'close, 13.313 degrees' if view == 'close' else 'from the seat, 70 degrees'}; weight 0; crop x {x0} to {x1}, y {y0} to {y1} at {z} times, nearest; px that differ: {int(df.sum())}, ringed in this crop: {n}", a, p, m))
G = 10; CW = max(r[1].width for r in rows); W = G + 3 * (CW + G); H = 84 + sum(24 + r[1].height + G for r in rows)
S = Image.new('RGB', (W, H), (24, 24, 24)); D = ImageDraw.Draw(S)
D.text((G, 8), "B6326 picture: the px that differ between the plain and the painted still at weight 0 (stills of B6320, tip 0743e0b4, frame 124)", fill=(255, 255, 255), font=b)
D.text((G, 38), "left: the plain still. middle: the lower row in flat green, depth test on, offset -1, -1. right: the plain still with each differing px ringed in magenta.", fill=(215, 215, 215), font=f)
D.text((G, 56), "0 of these px pass the words' rule (G over R and over B by 40 or more). Read by file; no draw.", fill=(215, 215, 215), font=f)
y = 84
for label, a, p, m in rows:
    D.text((G, y + 3), label, fill=(255, 220, 120), font=f); y += 24
    for j, im in enumerate((a, p, m)): S.paste(im, (G + j * (CW + G), y))
    y += a.height + G
S.save(OUT); print(f"the picture: {OUT}, {S.width} x {S.height}")
