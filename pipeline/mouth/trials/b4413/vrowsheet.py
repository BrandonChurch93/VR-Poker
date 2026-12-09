#!/usr/bin/env python3
"""vrowsheet.py <out.png> <key.txt> <kind>=<film seat6 still>,<film seat still>,<rough seat6 still>,<rough seat still> <kind>=...: B4413 (3), one sheet by lot
for two free readers: Vince's laughing mouth on the pair as placed and on the trial with the lower row raised. Rows: 1 film close (the laugh's peak, proofP.mjs
--faces laugh --line C6.21, preset hand.before-draw, the seat's eye at 13.3 degrees upright), 2 film from the seat (26.3 degrees upright, its crop shown at twice
its size), 3 rough close, 4 rough from the seat. Columns: R, a copy of F2's laughing mouth (/tmp/apcopy/F2.png, a copy made in /tmp, never the approved file;
crop 1650,480,1940,648, the same px in every row, shown at 270/168 of its size), then the two kinds as A and B by lot, a new lot in every row. On the sheet stand
only R, A, B, the row numbers and a foot line that names the rows and no kind (B2676, B4075 (4)); the key (which kind stands where in each row, each still's path
and sha256) goes to <key.txt> alone and is never committed. Close cells are the stills' own px, not scaled; the seat's cells are scaled 2 times (LANCZOS).
Env VCROP6 / VCROP3: the crops' left top corner (x,y) in the 1,080 px stills."""
import sys, os, random, hashlib
from PIL import Image, ImageDraw, ImageFont
out, keyf = sys.argv[1:3]; kinds = [a.split('=', 1) for a in sys.argv[3:]]; kinds = [(k, v.split(',')) for k, v in kinds]; LET = 'AB'
c6 = tuple(int(v) for v in os.environ.get('VCROP6', '170,485').split(',')); c3 = tuple(int(v) for v in os.environ.get('VCROP3', '355,512').split(','))
ROWS = [('film', "the laugh's peak, close", 0, (c6[0], c6[1], c6[0] + 600, c6[1] + 270)), ('film', "the laugh's peak, from the seat (shown at twice its size)", 1, (c3[0], c3[1], c3[0] + 300, c3[1] + 135)),
        ('rough', "the laugh's peak, close", 2, (c6[0], c6[1], c6[0] + 600, c6[1] + 270)), ('rough', "the laugh's peak, from the seat (shown at twice its size)", 3, (c3[0], c3[1], c3[0] + 300, c3[1] + 135))]
CW, CH, M, G = 600, 270, 44, 12
W = Image.new('RGB', (M + 3 * (CW + G) + M - G, M + len(ROWS) * (CH + G) + M - G + 50), (24, 24, 28)); dr = ImageDraw.Draw(W)
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 20); small = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
except Exception: font = small = ImageFont.load_default()
ref = Image.open('/tmp/apcopy/F2.png').convert('RGB').crop((1650, 480, 1940, 648)); rw = int(round(290 * CH / 168)); ref = ref.resize((rw, CH), Image.LANCZOS)
rng = random.Random(int.from_bytes(os.urandom(8), 'big')); key = []
for i, c in enumerate('R' + LET): dr.text((M + i * (CW + G) + CW // 2 - 6, 12), c, fill=(230, 230, 230), font=font)
for r, (t, n, j, box) in enumerate(ROWS):
    y = M + r * (CH + G); dr.text((12, y + CH // 2 - 10), str(r + 1), fill=(230, 230, 230), font=font); W.paste(ref, (M + (CW - rw) // 2, y))
    order = kinds[:]; rng.shuffle(order); line = []
    if os.environ.get('VLOT'): order = [dict(kinds and [(k, (k, v)) for k, v in kinds])[n_] for n_ in os.environ['VLOT'].split(';')[r].split(',')]   # the same lot again (the clerk's ask, 7:37 PM MT, Dec 8): 'a,b;b,a;...' by kinds' names, read from the key
    for i, (k, st) in enumerate(order):
        p = st[j]; im = Image.open(p).convert('RGB').crop(box)
        if im.size != (CW, CH) and not os.environ.get('VDRAWN'): im = im.resize((CW, CH), Image.LANCZOS)   # VDRAWN=1: every cell of A and B at its drawn size, the seat's cell in its cell's middle
        W.paste(im, (M + (i + 1) * (CW + G) + (CW - im.size[0]) // 2, y + (CH - im.size[1]) // 2)); line.append(f"{LET[i]} = {k} ({p}, sha256 {hashlib.sha256(open(p, 'rb').read()).hexdigest()[:16]})")
    key.append(f"row {r + 1}: {t}, {n}: " + '; '.join(line))
dr.text((M, W.size[1] - 46), "Vince. Rows 1 and 2 film, 3 and 4 rough; 1 and 3: the laugh's peak, close (13.3 degrees upright, the stills' own px); 2 and 4: the same from the seat (26.3 degrees upright, " + ("the stills' own px" if os.environ.get('VDRAWN') else "shown at twice its size") + ").", fill=(170, 170, 170), font=small)
dr.text((M, W.size[1] - 26), os.environ.get('VFOOT', "R: a copy of F2's laughing mouth. A and B: two kinds, in an order drawn by lot anew in every row."), fill=(170, 170, 170), font=small)
W.save(out); open(keyf, 'w').write('\n'.join(key) + '\n'); print(out, W.size, os.path.getsize(out))
