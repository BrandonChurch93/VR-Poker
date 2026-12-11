#!/usr/bin/env python3
"""read_b6338f.py <print.json of sheetdraw_b6338f.mjs> <out picture.png> (B6338 (5), read F; WORDS_b6338_5.md pushed first). By file, no draw.
For each cell: the px that differ between the plain still and the still with the lower row painted flat at offset 0, 0; those that pass the count
rule (G over R and over B by 40 or more in the painted still and not in the plain one); those moved toward green; every px that differs in a
weight-0 cell (up to 40) with its place, both colours and the plain px's luma against the median of its 8 neighbours.
The picture: a row a cell: plain, painted at 0, 0, and the plain with each px that differs ringed in magenta.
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
    A = ld(c['plain']); B = ld(c['paint']); L = lu(A); (x0, y0, x1, y1), z = CROP[c['view']]
    df = np.abs(A - B).max(axis=2) > 0; rule = (gm(B) >= 40) & ~(gm(A) >= 40); ys, xs = np.where(df); col = rule.sum(axis=0)
    inc = int(((xs >= x0) & (xs < x1) & (ys >= y0) & (ys < y1)).sum())
    print(f"{c['key']} | {c['what']} | differ {int(df.sum())} (in the picture's crop {inc}) | pass the rule {int(rule.sum())} (columns {int((col > 0).sum())}, tallest {int(col.max())}) | moved toward green {int((gm(B)[df] > gm(A)[df]).sum())} | box of those that differ {(int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())) if len(xs) else None}")
    if c['weight'] == 0:
        for y, x in list(zip(ys, xs))[:40]:
            nb = [L[y + dy, x + dx] for dy in (-1, 0, 1) for dx in (-1, 0, 1) if (dx, dy) != (0, 0)]
            print(f"      ({x}, {y}) plain {tuple(int(v) for v in A[y, x])} painted {tuple(int(v) for v in B[y, x])} least {int(gm(B)[y, x])} | the plain px over its 8 neighbours' median luma by {L[y, x] - float(np.median(nb)):.1f} | passes {bool(rule[y, x])}")
    cr = lambda M: Image.fromarray(M.astype('uint8')).crop((x0, y0, x1, y1)).resize(((x1 - x0) * z, (y1 - y0) * z), Image.NEAREST)
    m = cr(A); D = ImageDraw.Draw(m)
    for y, x in zip(ys, xs):
        if x0 <= x < x1 and y0 <= y < y1: D.rectangle(((x - x0) * z - 3, (y - y0) * z - 3, (x - x0 + 1) * z + 2, (y - y0 + 1) * z + 2), outline=(255, 0, 255), width=2)
    rows.append((f"{c['what']}; eye {tuple(c['eye'])}; crop x {x0} to {x1}, y {y0} to {y1} at {z} times, nearest; differ {int(df.sum())}, pass {int(rule.sum())}, ringed here {inc}", cr(A), cr(B), m))
G = 10; CW = max(r[1].width for r in rows); W = G + 3 * (CW + G); H = 84 + sum(24 + r[1].height + G for r in rows)
S = Image.new('RGB', (W, H), (24, 24, 24)); D = ImageDraw.Draw(S)
D.text((G, 8), "B6338 (5) read F: the lower row's paint at offset 0, 0, the tip's own film head a461f884, tip 0743e0b4, night.first, F1.03, frame 124", fill=(255, 255, 255), font=b)
D.text((G, 38), "each row, left to right: the plain still; the lower row in flat green at offset 0, 0; the plain still with each px that differs ringed in magenta.", fill=(215, 215, 215), font=f)
D.text((G, 56), "sal_laughLowerRow held by hand at the weight named; every other weight the page's own. Scratch: nothing named, offered or laid.", fill=(215, 215, 215), font=f)
y = 84
for label, *ims in rows:
    D.text((G, y + 3), label, fill=(255, 220, 120), font=f); y += 24
    for j, im in enumerate(ims): S.paste(im, (G + j * (CW + G), y))
    y += ims[0].height + G
S.save(OUT); print(f"the picture: {OUT}, {S.width} x {S.height}")
