#!/usr/bin/env python3
"""sl5sheet.py <out.png> <key.txt> <stills dir> <kindA label> <kindB label>: B2776, one sheet for the readers: Sal's mouth on the game's own take with the list read
(saltake.sh), rows: F1.03 frame 124 then D2.10 frame 35, each on rough then film, each from 13.3 degrees upright (front) then from the seat (26.3 degrees upright).
Columns: R, a copy of F1's laughing mouth (/tmp/apcopy/F1.png, crop 1630,470,1900,600, the same px in every row), then the two kinds as A and B by lot, a new lot
in every row. The front cells are the still's own px (crop 600 by 270); the seat cells are a crop 300 by 135 shown at twice its size. On the sheet stand only R, A,
B, the row numbers and a foot line that names both kinds' heads by commit in an order that is not the columns' (B1481 (5), env SL5FOOT); the key (which kind is A in each row, each head's path and blob) is written to <key.txt> and nowhere on the sheet."""
import sys, os, random, subprocess
from PIL import Image, ImageDraw, ImageFont
out, keyf, D, ka, kb = sys.argv[1:6]
CROPS = {('F1.03', 'front'): (225, 452, 825, 722), ('F1.03', 'seat'): (386, 511, 686, 646), ('D2.10', 'front'): (225, 452, 825, 722), ('D2.10', 'seat'): (386, 511, 686, 646)}
for a in sys.argv[6:]:
    k, v = a.split('='); l, w = k.split(':'); CROPS[(l, w)] = tuple(int(x) for x in v.split(','))
rows = [(l, f, t, v) for l, f in (('F1.03', 124), ('D2.10', 35)) for t in ('rough', 'film') for v in ('front', 'seat')]
CW, CH, M, G = 600, 270, 44, 12
FOOT = os.environ.get('SL5FOOT', ''); W = Image.new('RGB', (M + 3 * (CW + G) + M - G + 0, M + len(rows) * (CH + G) + M - G + (30 if FOOT else 0)), (24, 24, 28)); dr = ImageDraw.Draw(W)
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 20)
except Exception: font = ImageFont.load_default()
ref = Image.open('/tmp/apcopy/F1.png').convert('RGB').crop((1630, 470, 1900, 600)); rw = int(round(270 * CH / 130)); ref = ref.resize((rw, CH), Image.LANCZOS)
rng = random.Random(int.from_bytes(os.urandom(8), 'big')); key = []
for i, c in enumerate('RAB'): dr.text((M + i * (CW + G) + CW // 2 - 6, 12), c, fill=(230, 230, 230), font=font)
for r, (l, f, t, v) in enumerate(rows):
    y = M + r * (CH + G); dr.text((12, y + CH // 2 - 10), str(r + 1), fill=(230, 230, 230), font=font)
    W.paste(ref, (M + (CW - rw) // 2, y))
    order = [ka, kb]; rng.shuffle(order)
    for i, k in enumerate(order):
        p = f'{D}/{k}/sal_{t}_{v}_{l}_f{f}.png'; im = Image.open(p).convert('RGB').crop(CROPS[(l, v)])
        if im.size != (CW, CH): im = im.resize((CW, CH), Image.LANCZOS)
        W.paste(im, (M + (i + 1) * (CW + G), y))
    key.append(f"row {r + 1}: {l} frame {f}, {t}, {v}: A = {order[0]}, B = {order[1]}")

if FOOT:
    try: small = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
    except Exception: small = font
    dr.text((M, W.size[1] - 40), FOOT, fill=(170, 170, 170), font=small)
W.save(out); open(keyf, 'w').write('\n'.join(key) + '\n'); print(out, W.size, os.path.getsize(out))
