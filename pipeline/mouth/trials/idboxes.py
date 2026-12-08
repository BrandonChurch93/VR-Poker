#!/usr/bin/env python3
"""idboxes.py <lit dir> <id dir> <out.png>: B3978 (3), for m260's prints 2, 4, 5 on Sal's close cell of the take (F1.03 frame 124): three boxes on each tier
(the corner by the cigar's band, the left corner, the upper row's notch), the lit still beside maskloop.py's id still at 8 times, and for each box the id
still's px by colour: skin from before (grey), skin from behind (cyan), the lip loop (orange), upper row (red), lower row (green), gums (yellow), tongue
(magenta), hollow (white), other (the cigar, mixed edges). No draw."""
import sys, numpy as np
from PIL import Image, ImageDraw
lit, idd, out = sys.argv[1:4]
BOX = {'by the band': (830, 535, 890, 595), 'left corner': (465, 510, 535, 570), 'upper row': (560, 530, 630, 580)}
# the colours as the page shows them in the id still (read off the stills: the unlit flat colours after the page's tone)
COL = {'skin from before': (208, 191, 191), 'hollow': (239, 219, 219), 'skin from behind': (162, 220, 219), 'lip loop': (255, 128, 0), 'upper row': (255, 15, 19), 'lower row': (150, 225, 80), 'gums': (255, 255, 0), 'tongue': (255, 0, 255)}
TOL = {'skin from before': 10, 'hollow': 10, 'skin from behind': 30}
tiles = []
for t in ('film', 'rough'):
    L = Image.open(f'{lit}/sal_{t}_seat6_F1.03_f124.png').convert('RGB'); I = Image.open(f'{idd}/sal_{t}_seat6_F1.03_f124.png').convert('RGB')
    for name, b in BOX.items():
        a = np.asarray(I.crop(b)).astype(int); n = a.shape[0] * a.shape[1]; left = np.ones(a.shape[:2], bool); line = []
        for k, c in COL.items():
            m = (np.abs(a - np.array(c)).max(2) <= TOL.get(k, 40)) & left; left &= ~m
            if m.sum(): line.append(f"{k} {int(m.sum())}")
        print(f"{t}, {name}, box {b} ({n} px): " + ', '.join(line) + f", other {int(left.sum())}")
        tiles.append((f"{t}, {name}", L.crop(b).resize(((b[2] - b[0]) * 8, (b[3] - b[1]) * 8), Image.LANCZOS), I.crop(b).resize(((b[2] - b[0]) * 8, (b[3] - b[1]) * 8), Image.NEAREST)))
W = Image.new('RGB', (10 + sum(2 * tl[1].size[0] + 20 for tl in tiles[:3]), 2 * 520 + 10), (24, 24, 28)); d = ImageDraw.Draw(W)
for i, (name, a, b) in enumerate(tiles):
    x = 10 + sum(2 * tl[1].size[0] + 20 for tl in tiles[:i % 3]); y = (i // 3) * 520 + 24
    d.text((x, y - 18), name + ': lit, id', fill=(230, 230, 230)); W.paste(a, (x, y)); W.paste(b, (x + a.size[0] + 4, y))
W.save(out); print(out, W.size)
