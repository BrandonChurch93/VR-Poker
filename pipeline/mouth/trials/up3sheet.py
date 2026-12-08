#!/usr/bin/env python3
"""up3sheet.py <out.png> <key.txt> <stills dir> <kind> ... (three to six kinds): B3526 (3) / B3464 (3), one sheet for the readers: Sal's mouth at the laugh's peak on the
game's own take with the list read (saltake.sh: F1.03, frame 124), rows: rough then film, each from 13.3 degrees upright (front) then from the seat's eye
(26.3 degrees upright). Columns: R, a copy of F1's laughing mouth (/tmp/apcopy/F1.png, a copy made in /tmp, never the approved file; crop 1630,470,1900,600,
the same px in every row), then the kinds as A, B, C (to F) by lot, a new lot in every row. The front cells are the still's own px (crop 600 by 270); the seat
cells are a crop 300 by 135 shown at twice its size. On the sheet stand only R, A, B, C, the row numbers and a foot line (env UP3FOOT) that names the tree and
the head's commit and no kind (B2676, B3183 (7)); the key (which kind stands where in each row, each still's path and sha256) goes to <key.txt> alone."""
import sys, os, random, hashlib
from PIL import Image, ImageDraw, ImageFont
out, keyf, D = sys.argv[1:4]; kinds = sys.argv[4:]; LET = 'ABCDEF'[:len(kinds)]
CROPS = {'front': (225, 452, 825, 722), 'seat': (386, 511, 686, 646)}
rows = [('F1.03', 124, t, v) for t in ('rough', 'film') for v in ('front', 'seat')]
CW, CH, M, G = 600, 270, 44, 12
FOOT = os.environ.get('UP3FOOT', ''); W = Image.new('RGB', (M + (len(kinds) + 1) * (CW + G) + M - G, M + len(rows) * (CH + G) + M - G + (30 if FOOT else 0)), (24, 24, 28)); dr = ImageDraw.Draw(W)
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 20)
except Exception: font = ImageFont.load_default()
ref = Image.open('/tmp/apcopy/F1.png').convert('RGB').crop((1630, 470, 1900, 600)); rw = int(round(270 * CH / 130)); ref = ref.resize((rw, CH), Image.LANCZOS)
rng = random.Random(int.from_bytes(os.urandom(8), 'big')); key = []
for i, c in enumerate('R' + LET): dr.text((M + i * (CW + G) + CW // 2 - 6, 12), c, fill=(230, 230, 230), font=font)
for r, (l, f, t, v) in enumerate(rows):
    y = M + r * (CH + G); dr.text((12, y + CH // 2 - 10), str(r + 1), fill=(230, 230, 230), font=font)
    W.paste(ref, (M + (CW - rw) // 2, y))
    order = kinds[:]; rng.shuffle(order); line = []
    for i, k in enumerate(order):
        p = f'{D}/{k}/sal_{t}_{v}_{l}_f{f}.png'; im = Image.open(p).convert('RGB').crop(CROPS[v])
        if im.size != (CW, CH): im = im.resize((CW, CH), Image.LANCZOS)
        W.paste(im, (M + (i + 1) * (CW + G), y)); line.append(f"{LET[i]} = {k} ({p}, sha256 {hashlib.sha256(open(p, 'rb').read()).hexdigest()[:16]})")
    key.append(f"row {r + 1}: {l} frame {f}, {t}, {v}: " + '; '.join(line))
if FOOT:
    try: small = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
    except Exception: small = font
    dr.text((M, W.size[1] - 40), FOOT, fill=(170, 170, 170), font=small)
W.save(out); open(keyf, 'w').write('\n'.join(key) + '\n'); print(out, W.size, os.path.getsize(out))
