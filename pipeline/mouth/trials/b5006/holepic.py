#!/usr/bin/env python3
"""holepic.py <dir of stills> <out png>: B5006 (4), the print's picture. Sal, rough, D2.10 frame 9, three views: the lit still beside the flat part colours
through the same camera, px drawn 2 by 2 (the 26.3 degree view 4 by 4), no smoothing; under them the left corner of the 13.3 degree view, each px 6 by 6:
lit, part colours, and lit with every px of the opening under Lum 20 painted (0, 255, 255)."""
import sys, numpy as np
from PIL import Image, ImageDraw
D, OUT = sys.argv[1:3]; BG = (40, 40, 40); rows = []
def pair(v, c, s, mark=False):
    L = Image.open(f'{D}/sal_rough_{v}_D2.10_f9.png').convert('RGB').crop(c); P = Image.open(f'{D}/sal_rough_{v}_D2.10_f9.parts.png').convert('RGB').crop(c); cells = [L, P]
    if mark:
        a = np.array(L).astype(float); p = np.array(P).astype(int); lum = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
        ins = np.zeros(lum.shape, bool)
        for col in ((255, 15, 19), (156, 221, 86), (242, 219, 102), (255, 39, 221), (239, 219, 219)): ins |= np.abs(p - np.array(col)).sum(2) <= 6
        m = np.array(L); m[ins & (lum < 20)] = (0, 255, 255); cells.append(Image.fromarray(m))
    cells = [x.resize((x.width * s, x.height * s), Image.NEAREST) for x in cells]; r = Image.new('RGB', (sum(x.width for x in cells) + 10 * (len(cells) - 1), cells[0].height), BG); x0 = 0
    for x in cells: r.paste(x, (x0, 0)); x0 += x.width + 10
    return r
items = [("13.3 degrees upright (seat6): lit | flat part colours; crop (300,650,760,830), px 2 by 2", pair('seat6', (300, 650, 760, 830), 2)),
         ("the view named front: lit | flat part colours; crop (300,620,760,800), px 2 by 2", pair('front', (300, 620, 760, 800), 2)),
         ("26.3 degrees upright (seat): lit | flat part colours; crop (415,595,645,685), px 4 by 4", pair('seat', (415, 595, 645, 685), 4)),
         ("13.3 degrees, the left corner, crop (315,675,475,765), px 6 by 6: lit | flat part colours | lit with the opening's px under Lum 20 in (0,255,255)", pair('seat6', (315, 675, 475, 765), 6, True))]
W = max(r.width for _, r in items) + 20; H = sum(r.height + 34 for _, r in items) + 40; im = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(im); y = 8
for t, r in items: d.text((10, y), t, fill=(235, 235, 235)); y += 16; im.paste(r, (10, y)); y += r.height + 18
d.text((10, y), "Sal, rough, take D2.10 frame 9 (night.first), the join's rough file at 09ad72e7 (blob c647356e). Part colours: upper row red, lower row green, tongue yellow, hollow pale, skin grey; the brown at right is the cigar.", fill=(235, 235, 235))
im.save(OUT); print(im.size)
