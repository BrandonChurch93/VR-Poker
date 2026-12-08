#!/usr/bin/env python3
"""ru2sheet.py <out.png> <key.txt> <stills dir> <kind> <kind>: B3916, one sheet by lot for two readers: Sal's lower row as it stands and with the trial
raise. Rows: film then rough, each: the laugh's peak close (the game's take F1.03 frame 124 on night.first, the seat's eye at 13.3 degrees upright), the same
from the seat (26.3 degrees upright, its crop shown at twice its size), rest, the smile and the widest speech shape (close). Columns: R, a copy of F1's
laughing mouth (/tmp/apcopy/F1.png, a copy made in /tmp, never the approved file; crop 1630,470,1900,600, the same px in every row), then the two kinds as A
and B by lot, a new lot in every row. On the sheet stand only R, A, B, the row numbers and a foot line that names the rows' poses and the tree and no kind
(B2676); the key (which kind stands where in each row, each still's path and sha256) goes to <key.txt> alone. Stills by ru2draw.sh. Env RU2CROP6 / RU2CROP3:
the crops' left top corner (x,y) in the 1,080 px stills."""
import sys, os, random, hashlib
from PIL import Image, ImageDraw, ImageFont
out, keyf, D = sys.argv[1:4]; kinds = sys.argv[4:]; LET = 'AB'[:len(kinds)]
c6 = tuple(int(v) for v in os.environ.get('RU2CROP6', '390,475').split(',')); c3 = tuple(int(v) for v in os.environ.get('RU2CROP3', '490,508').split(','))
CROPS = {'seat6': (c6[0], c6[1], c6[0] + 600, c6[1] + 270), 'seat': (c3[0], c3[1], c3[0] + 300, c3[1] + 135)}
POSES = [(n + ', ' + w, v, st) for n, st in (('rest', 'rest'), ('the smile', 'smile'), ("the laugh's peak", 'F1.03_f124'), ('the widest speech shape', 'speechWidest')) for w, v in (('close', 'seat6'), ('from the seat at 70', 'seat1'))]
C1 = {'F1.03_f124': (560, 545), 'rest': (530, 570), 'smile': (527, 542), 'speechWidest': (527, 571)}   # the mouth's middle in the seat1 stills (the seat at 70 degrees, no zoom): crop 200 x 90 px, shown at three times its size
C6 = {'F1.03_f124': (390, 475), 'rest': (190, 555), 'smile': (160, 395), 'speechWidest': (110, 595)}   # ru2sheet.py's own close crops, 600 x 270
def cropOf(v, st): return (C6[st][0], C6[st][1], C6[st][0] + 600, C6[st][1] + 270) if v == 'seat6' else (C1[st][0] - 100, C1[st][1] - 45, C1[st][0] + 100, C1[st][1] + 45)
rows = [(t, n, v, s) for t in ('film', 'rough') for n, v, s in POSES]
CW, CH, M, G = 600, 270, 44, 12
FOOT = os.environ.get('RU2FOOT', ''); W = Image.new('RGB', (M + (len(kinds) + 1) * (CW + G) + M - G, M + len(rows) * (CH + G) + M - G + 50), (24, 24, 28)); dr = ImageDraw.Draw(W)
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 20); small = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
except Exception: font = small = ImageFont.load_default()
ref = Image.open('/tmp/apcopy/F1.png').convert('RGB').crop((1630, 470, 1900, 600)); rw = int(round(270 * CH / 130)); ref = ref.resize((rw, CH), Image.LANCZOS)
rng = random.Random(int.from_bytes(os.urandom(8), 'big')); key = []
for i, c in enumerate('R' + LET): dr.text((M + i * (CW + G) + CW // 2 - 6, 12), c, fill=(230, 230, 230), font=font)
for r, (t, n, v, s) in enumerate(rows):
    y = M + r * (CH + G); dr.text((12, y + CH // 2 - 10), str(r + 1), fill=(230, 230, 230), font=font)
    W.paste(ref, (M + (CW - rw) // 2, y))
    order = kinds[:]; rng.shuffle(order); line = []
    for i, k in enumerate(order):
        p = f'{D}/{k}/sal_{t}_{v}_{s}.png'; im = Image.open(p).convert('RGB').crop(cropOf(v, s))
        if im.size != (CW, CH): im = im.resize((CW, CH), Image.LANCZOS)
        W.paste(im, (M + (i + 1) * (CW + G), y)); line.append(f"{LET[i]} = {k} ({p}, sha256 {hashlib.sha256(open(p, 'rb').read()).hexdigest()[:16]})")
    key.append(f"row {r + 1}: {t}, {n}: " + '; '.join(line))
n = len(POSES); dr.text((M, W.size[1] - 46), f'Rows 1 to {n} film, {n + 1} to {2 * n} rough; in each {n}: rest, the smile, the laugh\'s peak, the widest speech shape, each close (13.3 degrees upright) and then from the seat at 70 degrees (its crop shown at three times its size).', fill=(170, 170, 170), font=small)
if FOOT: dr.text((M, W.size[1] - 26), FOOT, fill=(170, 170, 170), font=small)
W.save(out); open(keyf, 'w').write('\n'.join(key) + '\n'); print(out, W.size, os.path.getsize(out))
