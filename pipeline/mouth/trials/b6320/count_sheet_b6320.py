#!/usr/bin/env python3
"""count_sheet_b6320.py <print.json of sheetdraw_b6320.mjs> <approved copy.png> <out sheet.png> <out counts.txt> (B6320 (4); WORDS_b6320.md pushed first).
The count, by the words' rule: a px is the lower row's where G is over R and over B by 40 or more in the painted still and not in the plain one.
For each cell: the px, the columns with such px, the tallest column, the px's box. Then ONE sheet, its name written in the picture: at the left a copy
of the approved laughing mouth (the copy given, crop 1630,470,1900,600, as b4046sheet.py and ru2sheet.py carry it), then the weights 0, 0.5, 1; a row
for each head and view; each cell the plain crop over the same crop of the painted still. Close: crop x 340 to 740, y 380 to 600 of the still, as
drawn, not scaled. From the seat: crop x 490 to 590, y 485 to 540 at 4 times, nearest. The approved crop: 270 x 130 px at 400 / 270 times, Lanczos.
Never give this a file under references/approved: give a copy."""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
P, AP, OUT, TXT = sys.argv[1:5]
if '/references/approved/' in os.path.realpath(AP) + '/': sys.exit('STOPPED: the approved file itself was given; give a copy')
TITLE = os.environ.get('SHEET_TITLE', "B6320 sheet: Sal's lower row at the page's own instant")
SUB = os.environ.get('SHEET_SUB', '')
d = json.load(open(P)); isg = lambda M: (M[..., 1] - M[..., 0] >= 40) & (M[..., 1] - M[..., 2] >= 40)
CROP = {'close': ((340, 380, 740, 600), 1), 'seat': ((490, 485, 590, 540), 4)}
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 17); small = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13); big = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
except Exception: font = small = big = ImageFont.load_default()
rows, lines = [], []
for key, pg in d['pages'].items():
    for view in ('close', 'seat'):
        cells = []
        for c in pg.get('cells', []):
            if c['view'] != view: continue
            A = np.asarray(Image.open(c['plain']).convert('RGB')).astype(int); B = np.asarray(Image.open(c['paint']).convert('RGB')).astype(int)
            g = isg(B) & ~isg(A); col = g.sum(axis=0); xs = np.where(col > 0)[0]; ys = np.where(g.any(axis=1))[0]
            n = int(g.sum()); cols = int(len(xs)); tall = int(col.max()) if n else 0; box = (int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())) if n else None
            (x0, y0, x1, y1), z = CROP[view]; inc = int(g[y0:y1, x0:x1].sum())
            lines.append(f"{key} | {view} | weight {c['weight']} | lower row px {n} | columns {cols} | tallest column {tall} | box {box} | of them in the sheet's crop {inc} | px that differ plain to painted {int((np.abs(A - B).max(axis=2) > 0).sum())}")
            crop = lambda f: (lambda im: im.resize((im.width * z, im.height * z), Image.NEAREST) if z != 1 else im)(Image.open(f).convert('RGB').crop((x0, y0, x1, y1)))
            cells.append((c['weight'], n, cols, tall, crop(c['plain']), crop(c['paint'])))
        if cells: rows.append((pg['label'], view, cells))
open(TXT, 'w').write('\n'.join(lines) + '\n'); print('\n'.join(lines))
ap = Image.open(AP).convert('RGB').crop((1630, 470, 1900, 600)); ap = ap.resize((400, round(130 * 400 / 270)), Image.LANCZOS)
CW, CH, GAP, LAB, RL, TOP = 400, 220, 12, 22, 26, 152
W = GAP + 4 * (CW + GAP); H = TOP + len(rows) * (RL + LAB + 2 * CH + 6 + GAP) + 10
S = Image.new('RGB', (W, H), (24, 24, 24)); D = ImageDraw.Draw(S)
D.text((GAP, 8), TITLE, fill=(255, 255, 255), font=big)
for i, t in enumerate(SUB.split('|')): D.text((GAP, 40 + i * 17), t.strip(), fill=(215, 215, 215), font=small)
y = TOP
for label, view, cells in rows:
    vw = 'close (13.313 degrees; crop 400 x 220 px as drawn, not scaled)' if view == 'close' else 'from the seat (70 degrees; crop 100 x 55 px at 4 times, nearest)'
    D.text((GAP, y + 3), f"{label}; {vw}", fill=(255, 220, 120), font=font); y += RL
    D.text((GAP, y + 3), 'approved copy (R4 F1), 1.48 times, Lanczos', fill=(200, 200, 200), font=small); S.paste(ap, (GAP, y + LAB))
    for j, (w, n, cols, tall, a, b) in enumerate(cells):
        x = GAP + (j + 1) * (CW + GAP)
        D.text((x, y + 3), f"weight {w:g}: {n:,} px, {cols} columns, tallest {tall} px", fill=(255, 255, 255), font=small)
        S.paste(a, (x, y + LAB)); S.paste(b, (x, y + LAB + CH + 6))
    D.text((GAP, y + LAB + CH + 6 + 4), 'upper: the plain still', fill=(170, 170, 170), font=small); D.text((GAP, y + LAB + CH + 6 + 22), 'lower: the lower row in flat green,', fill=(170, 170, 170), font=small); D.text((GAP, y + LAB + CH + 6 + 39), 'the depth test on (what of it is seen)', fill=(170, 170, 170), font=small)
    y += LAB + 2 * CH + 6 + GAP
S.save(OUT); print(f"the sheet: {OUT}, {S.width} x {S.height}, {os.path.getsize(OUT)} B")
