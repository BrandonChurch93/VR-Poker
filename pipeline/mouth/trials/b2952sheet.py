#!/usr/bin/env python3
"""b2952sheet.py <out.png> <key.txt> <stills dir> <kindA label> <kindB label>: B2952 (2), one sheet for the readers: Sal's mouth, two fitted pairs, rows: the smile
(proof.mjs --faces smile), the laugh's peak (the game's own take F1.03, frame 124) and D2.10's frame 9 (the game's own take), each on rough then film, each close
(13.3 degrees upright) then from the seat's eye (26.3 degrees upright). Columns: R, a copy of the approved sheet's face (/tmp/apcopy/F1.png: the smiling face's mouth
in the smile's rows, the laughing face's mouth in the others; the same px in each such row), then the two kinds as A and B by lot, a new lot in every row. The close
cells are the still's own px (crop 600 by 270); the seat cells are a crop 300 by 135 shown at twice its size. On the sheet stand only R, A, B, the row numbers with
each row's face, tier and angle, and a foot line that names both kinds' heads by commit in an order that is not the columns' (B1481 (5), env SHFOOT); the key (which
kind is A in each row, each head's path and blob) is written to <key.txt> and nowhere on the sheet."""
import sys, os, random, subprocess, hashlib
from PIL import Image, ImageDraw, ImageFont
out, keyf, D, ka, kb = sys.argv[1:6]
CROP = {'front13.3': (225, 452, 825, 722), 'seat26.3': (386, 511, 686, 646)}
for a in sys.argv[6:]:
    k, v = a.split('='); CROP[k] = tuple(int(x) for x in v.split(','))
FACES = (('smile', 'smile', 'the smile'), ('F1.03_f124', 'laugh', "the laugh's peak (F1.03 frame 124)"), ('D2.10_f9', 'laugh', 'D2.10 frame 9'))
REF = {'smile': (1655, 1328, 1925, 1458), 'laugh': (1630, 470, 1900, 600)}
rows = [(f, r, w, t, v) for f, r, w in FACES if f in os.environ.get('SHFACES', 'smile,F1.03_f124,D2.10_f9').split(',') for t in os.environ.get('SHTIERS', 'rough,film').split(',') for v in ('front13.3', 'seat26.3')]
CW, CH, M, G, TOP = 600, 270, 16, 12, 44
FOOT = os.environ.get('SHFOOT', '')
W = Image.new('RGB', (M + 3 * (CW + G) - G + M, TOP + len(rows) * (CH + G + 22) + (34 if FOOT else 6)), (24, 24, 28)); dr = ImageDraw.Draw(W)
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 20); small = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
except Exception: font = small = ImageFont.load_default()
f1 = Image.open('/tmp/apcopy/F1.png').convert('RGB'); rw = int(round(270 * CH / 130))
ref = {k: f1.crop(c).resize((rw, CH), Image.LANCZOS) for k, c in REF.items()}
rng = random.Random(int.from_bytes(os.urandom(8), 'big')); key = []
for i, c in enumerate(('R (a copy of the approved face)', 'A', 'B')): dr.text((M + i * (CW + G) + 6, 12), c, fill=(235, 235, 235), font=font)
for r, (f, rk, w, t, v) in enumerate(rows):
    y = TOP + r * (CH + G + 22)
    dr.text((M, y), f"row {r + 1}: {w}, {t}, " + ('close, 13.3 degrees upright, px as drawn' if v == 'front13.3' else "from the seat's eye, 26.3 degrees upright, px at 2 times"), fill=(235, 235, 235), font=small)
    y += 22; W.paste(ref[rk], (M + (CW - rw) // 2, y))
    order = [ka, kb]; rng.shuffle(order)
    for i, k in enumerate(order):
        p = f'{D}/{k}/sal_{t}_{v}_{f}.png'; im = Image.open(p).convert('RGB').crop(CROP[v])
        if im.size != (CW, CH): im = im.resize((CW, CH), Image.NEAREST)
        W.paste(im, (M + (i + 1) * (CW + G), y))
    key.append(f"row {r + 1} ({w}, {t}, {v}): A = {order[0]}, B = {order[1]}")
if FOOT: dr.text((M, W.height - 28), FOOT, fill=(235, 235, 235), font=small)
W.save(out)
blob = lambda p: subprocess.run(['git', '-C', '/home/user/workspace/VR-Poker', 'hash-object', p], capture_output=True, text=True).stdout[:8]
heads = os.environ.get('SHHEADS', '')
with open(keyf, 'w') as fh:
    fh.write(f"sheet {out} sha256 {hashlib.sha256(open(out, 'rb').read()).hexdigest()}\n" + '\n'.join(key) + '\n' + heads + '\n')
print(out, W.size, os.path.getsize(out)); print(open(keyf).read())
