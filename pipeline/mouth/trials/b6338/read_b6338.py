#!/usr/bin/env python3
"""read_b6338.py <print.json of sheetdraw_b6338.mjs> <out picture.png> (B6338 (2), (3); WORDS_b6338.md pushed first). By file, no draw.
For each cell and each offset (0, 0 and -1, -1): the px that differ between the plain and the painted still, those that pass the words' rule (G over
R and over B by 40 or more in the painted still and not in the plain one), those moved toward green; at offset 0, 0 every px that differs (up to 40
a cell) with its place, both colours, and the plain px's luma against the median of its 8 neighbours. The plain colour at (539, 547) of cell 2.
The picture: a row a cell: plain, painted at 0, 0, painted at -1, -1, and the plain with each px that differs at 0, 0 ringed in magenta.
Close: crop x 400 to 660, y 480 to 600 at 4 times, nearest. Seat: crop x 500 to 580, y 520 to 556 at 8 times, nearest."""
import json, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
d = json.load(open(sys.argv[1])); OUT = sys.argv[2]; pg = list(d['pages'].values())[0]
CROP = {'close': ((400, 480, 660, 600), 4), 'seat': ((500, 520, 580, 556), 8)}
ld = lambda f: np.asarray(Image.open(f).convert('RGB')).astype(int); gm = lambda M: np.minimum(M[..., 1] - M[..., 0], M[..., 1] - M[..., 2])
lu = lambda M: 0.299 * M[..., 0] + 0.587 * M[..., 1] + 0.114 * M[..., 2]
try: f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14); b = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
except Exception: f = b = ImageFont.load_default()
rows = []
for c in pg['cells']:
    A = ld(c['plain']); L = lu(A); (x0, y0, x1, y1), z = CROP[c['view']]; got = {}
    for tag, key in (('0, 0', 'paint'), ('-1, -1', 'paintOffsetMinus1')):
        B = ld(c[key]); df = np.abs(A - B).max(axis=2) > 0; rule = (gm(B) >= 40) & ~(gm(A) >= 40); ys, xs = np.where(df); got[tag] = (B, df, int(df.sum()), int(rule.sum()))
        col = rule.sum(axis=0)
        print(f"{c['key']} | {c['what']} | offset {tag} | differ {int(df.sum())} | pass the rule {int(rule.sum())} (columns {int((col > 0).sum())}, tallest {int(col.max())}) | moved toward green {int((gm(B)[df] > gm(A)[df]).sum())} | box of those that differ {(int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())) if len(xs) else None}")
        if tag == '0, 0' or c['weight'] == 0:
            for y, x in list(zip(ys, xs))[:40]:
                nb = [L[y + dy, x + dx] for dy in (-1, 0, 1) for dx in (-1, 0, 1) if (dx, dy) != (0, 0)]
                print(f"      offset {tag}: ({x}, {y}) plain {tuple(int(v) for v in A[y, x])} painted {tuple(int(v) for v in B[y, x])} least {int(gm(B)[y, x])} | the plain px over its 8 neighbours' median luma by {L[y, x] - float(np.median(nb)):.1f} | passes {bool(rule[y, x])}")
    if c['key'].startswith('c2'): print(f"      the plain still at (539, 547): {tuple(int(v) for v in A[547, 539])}; at (539, 545): {tuple(int(v) for v in A[545, 539])}")
    cr = lambda M: Image.fromarray(M.astype('uint8')).crop((x0, y0, x1, y1)).resize(((x1 - x0) * z, (y1 - y0) * z), Image.NEAREST)
    m = cr(A); D = ImageDraw.Draw(m); n = 0; B0, df0, nd0, np0 = got['0, 0']
    for y, x in zip(*np.where(df0)):
        if x0 <= x < x1 and y0 <= y < y1: n += 1; D.rectangle(((x - x0) * z - 3, (y - y0) * z - 3, (x - x0 + 1) * z + 2, (y - y0 + 1) * z + 2), outline=(255, 0, 255), width=2)
    rows.append((f"{c['what']}; eye {tuple(c['eye'])}; crop x {x0} to {x1}, y {y0} to {y1} at {z} times, nearest; at 0, 0: differ {nd0}, pass {np0}, ringed here {n}; at -1, -1: differ {got['-1, -1'][2]}, pass {got['-1, -1'][3]}", cr(A), cr(B0), cr(got['-1, -1'][0]), m))
G = 10; CW = max(r[1].width for r in rows); W = G + 4 * (CW + G); H = 84 + sum(24 + r[1].height + G for r in rows)
S = Image.new('RGB', (W, H), (24, 24, 24)); D = ImageDraw.Draw(S)
D.text((G, 8), "B6338 sheet: the lower row's paint at offset 0, 0 and at -1, -1, the tip's own rough head b59581fc, tip 0743e0b4, night.first, F1.03, frame 124", fill=(255, 255, 255), font=b)
D.text((G, 38), "each row, left to right: the plain still; the lower row in flat green at offset 0, 0; the same at offset -1, -1; the plain still with each px that differs at 0, 0 ringed in magenta.", fill=(215, 215, 215), font=f)
D.text((G, 56), "sal_laughLowerRow held by hand at the weight named; every other weight the page's own. Scratch: nothing named, offered or laid.", fill=(215, 215, 215), font=f)
y = 84
for label, *ims in rows:
    D.text((G, y + 3), label, fill=(255, 220, 120), font=f); y += 24
    for j, im in enumerate(ims): S.paste(im, (G + j * (CW + G), y))
    y += ims[0].height + G
S.save(OUT); print(f"the picture: {OUT}, {S.width} x {S.height}")
