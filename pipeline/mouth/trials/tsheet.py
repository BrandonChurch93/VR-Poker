#!/usr/bin/env python3
"""tsheet.py <out.jpg> <key.json>: Sal's tongue trials by lot (B2008 (3)). F1's copy named at the left, then four cells by lot
(the pair as it stands, T1, T2, T3), the lot drawn once for the whole sheet; rows: film and rough at the laugh from the front
(13.3 degrees upright) and from the seat (26.3 degrees upright), and film at the widest speech shape from the front and the seat."""
import sys, os, json, random, numpy as np
from PIL import Image, ImageDraw, ImageFont
out, keyf = sys.argv[1:3]
R = '/tmp/mouth-proof/sal33/tongue'
lots = ['P9', 'T1', 'T2', 'T3']; random.Random(int.from_bytes(os.urandom(8), 'big')).shuffle(lots)
rows = [('film', 'front', 'laugh', 'film, front 13.3 deg upright, laugh'), ('film', 'seat', 'laugh', 'film, seat 26.3 deg upright, laugh'),
        ('rough', 'front', 'laugh', 'rough, front 13.3 deg upright, laugh'), ('rough', 'seat', 'laugh', 'rough, seat 26.3 deg upright, laugh'),
        ('film', 'front', 'speechWidest', 'film, front 13.3 deg upright, widest speech'), ('film', 'seat', 'speechWidest', 'film, seat 26.3 deg upright, widest speech'),
        ('rough', 'seat', 'speechWidest', 'rough, seat 26.3 deg upright, widest speech')]
pal = np.array([(250, 10, 18), (150, 218, 84), (243, 220, 98), (255, 39, 221), (239, 219, 219)], float)
CW, CH, TH = 560, 184, 54; F = ImageFont.load_default(size=20)
S = Image.new('RGB', (CW * 5, (CH + TH) * len(rows)), 'white'); d = ImageDraw.Draw(S); key = {'lots': {chr(65 + i): l for i, l in enumerate(lots)}, 'stills': []}
f1 = Image.open('/tmp/f1copy/F1.png').convert('RGB').crop((1640, 470, 1900, 590))
for r, (t, v, f, lab) in enumerate(rows):
    y = r * (CH + TH); d.text((6, y + 4), lab, fill='black', font=F)
    box = {'front': (300, 532, 1140, 808), 'seat': (400, 520, 820, 658)}[v]
    if f == 'speechWidest': box = (box[0], box[1] + (20 if v == 'front' else 28), box[2], box[3] + (20 if v == 'front' else 28))   # the open jaw stands lower in the picture
    c = f1.resize((int(CH * 260 / 120), CH), Image.LANCZOS)
    S.paste(c, (0, y + TH)); d.text((6, y + 28), "F1's copy (its laugh; the same cell in every row)", fill='black', font=F)
    for i, l in enumerate(lots):
        p = f'{R}/{l}/sal_{t}_{v}_{f}plain.png'
        im = Image.open(p).convert('RGB').crop(box).resize((CW, CH), Image.LANCZOS); S.paste(im, (CW * (i + 1), y + TH))
        d.text((CW * (i + 1) + 6, y + 28), chr(65 + i), fill='black', font=F); key['stills'].append({'lot': chr(65 + i), 'row': lab, 'still': p, 'box': box})
S.save(out, quality=90); json.dump(key, open(keyf, 'w'), indent=1); print(out, S.size, os.path.getsize(out))
