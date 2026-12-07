#!/usr/bin/env python3
"""tnamed.py <out.jpg> <tier> <lot> [<lot> ...]: Sal's tongue lots side by side WITH their names (for the lead's own eye, not for a reader):
rows are the laugh and the widest speech from the front (13.3 degrees upright) and the seat (26.3 degrees upright), on one tier."""
import sys, os, numpy as np
from PIL import Image, ImageDraw, ImageFont
out, tier = sys.argv[1:3]; lots = sys.argv[3:]
R = '/tmp/mouth-proof/sal33/tongue'
rows = [('front', 'laugh', 'front 13.3 deg upright, laugh'), ('seat', 'laugh', 'seat 26.3 deg upright, laugh'),
        ('front', 'speechWidest', 'front 13.3 deg upright, widest speech'), ('seat', 'speechWidest', 'seat 26.3 deg upright, widest speech')]
CW, CH, TH = 560, 184, 30; F = ImageFont.load_default(size=20)
S = Image.new('RGB', (CW * len(lots), (CH + TH) * len(rows)), 'white'); d = ImageDraw.Draw(S)
for r, (v, f, lab) in enumerate(rows):
    y = r * (CH + TH)
    box = {'front': (300, 532, 1140, 808), 'seat': (400, 520, 820, 658)}[v]
    if f == 'speechWidest': box = (box[0], box[1] + (20 if v == 'front' else 28), box[2], box[3] + (20 if v == 'front' else 28))
    for i, l in enumerate(lots):
        p = f'{R}/{l}/sal_{tier}_{v}_{f}plain.png'
        if not os.path.exists(p): d.text((CW * i + 6, y + 4), f'{l}: no still', fill='red', font=F); continue
        im = Image.open(p).convert('RGB').crop(box).resize((CW, CH), Image.LANCZOS); S.paste(im, (CW * i, y + TH))
        d.text((CW * i + 6, y + 4), f'{l} {tier}, {lab}', fill='black', font=F)
S.save(out, quality=90); print(out, S.size, os.path.getsize(out))
