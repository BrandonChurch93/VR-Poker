#!/usr/bin/env python3
"""srsheet.py <out.png> <key.txt> <kind>=<stills dir> <kind>=<stills dir>: the lead's B4775 (3), ONE blind sheet for two free readers: Sal's rough alone,
two kinds by lot beside a copy of F1's laughing mouth: the laugh (the game's take F1.03, frame 124, night.first) and the widest speech shape (baked into
the head's rest place, the game left at rest), each from the seat's eye at 13.3 degrees upright, at 26.3 degrees upright and at the seat's own 70 degrees,
and one null row: the laugh at 13.3 degrees upright from 40 degrees to the side (proofP's view left34), a view no other row of the sheet holds
(B4765 (5)), with ONE kind (by lot) in both cells, laid in among the six at a place drawn by lot. Stills by /tmp/mi/partsdraw.sh (proofP.mjs), 1,080 px.
Columns: R, a copy of F1's laughing mouth (/tmp/apcopy/F1.png, a copy made in /tmp, never the approved file; crop 1630,470,1900,600, the same px in
every row, shown at 270/130 of its size), then A and B by lot, a new lot in every row. If the lot lays one kind in the same cell in all six rows that
hold both kinds, the whole lot is drawn again (B4714 (5)). Every cell of A and B is the still's own px, not scaled: 600 x 270 px at 13.3 degrees,
300 x 135 px in the cell's middle at 26.3 and at 70 degrees. The crops (env SRCROPS, a json of {row name: [x, y]}, the left top corner) are the same
for both kinds. On the sheet stand only R, A, B, the row numbers and a foot that names the rows and no kind (B2676); the key (which kind stands where
in each row, which row is the null row, each still's path and sha256) goes to <key.txt> alone, is never committed and goes to the lead alone (B3711).
Beside the sheet: <out less .png>_copy_cuts.png, the copy's cut at its own px (270 x 130)."""
import sys, os, random, hashlib, json
from PIL import Image, ImageDraw, ImageFont
out, keyf = sys.argv[1:3]; kinds = [tuple(a.split('=', 1)) for a in sys.argv[3:]]; LET = 'AB'
assert len(kinds) == 2
for a in sys.argv[1:]:
    if '/references/approved/' in os.path.realpath(a.split('=')[-1]) + '/': sys.exit('STOPPED: a file under references/approved is named')
C = json.loads(os.environ['SRCROPS'])
ROWS = [('laugh13', 'the laugh, 13.3 degrees upright', 'sal_rough_seat6_F1.03_f124.png', (600, 270)), ('laugh26', 'the laugh, 26.3 degrees upright', 'sal_rough_seat_F1.03_f124.png', (300, 135)),
        ('laugh70', 'the laugh, the seat\'s own 70 degrees', 'sal_rough_seat1_F1.03_f124.png', (300, 135)), ('speech13', 'the widest speech shape, 13.3 degrees upright', 'sal_rough_seat6_speechWidest.png', (600, 270)),
        ('speech26', 'the widest speech shape, 26.3 degrees upright', 'sal_rough_seat_speechWidest.png', (300, 135)), ('speech70', 'the widest speech shape, the seat\'s own 70 degrees', 'sal_rough_seat1_speechWidest.png', (300, 135))]
NULL = ('laughSide', 'the laugh, 13.3 degrees upright, from 40 degrees to the side', 'sal_rough_left34_F1.03_f124.png', (600, 270))
rng = random.Random(int.from_bytes(os.urandom(8), 'big')); draws = 0
while True:
    draws += 1; rows = [(r, None) for r in ROWS]; rows.insert(rng.randrange(len(ROWS) + 1), (NULL, rng.randrange(2)))
    lots = [rng.sample([0, 1], 2) if nk is None else [nk, nk] for r, nk in rows]
    if len({tuple(l) for (r, nk), l in zip(rows, lots) if nk is None}) > 1: break
CW, CH, M, G = 600, 270, 44, 12
W = Image.new('RGB', (M + 3 * (CW + G) + M - G, M + len(rows) * (CH + G) + M - G + 30 + 20 * len(rows)), (24, 24, 28)); dr = ImageDraw.Draw(W)
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 20); small = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
except Exception: font = small = ImageFont.load_default()
cut = Image.open('/tmp/apcopy/F1.png').convert('RGB').crop((1630, 470, 1900, 600)); rw = int(round(270 * CH / 130)); ref = cut.resize((rw, CH), Image.LANCZOS)
key = [f"lots drawn {draws} time(s) (B4714 (5): drawn again while one kind stood in the same cell in all six rows that hold both kinds)"]
for i, c in enumerate('R' + LET): dr.text((M + i * (CW + G) + CW // 2 - 6, 12), c, fill=(230, 230, 230), font=font)
f = M + len(rows) * (CH + G) + 6
for r, (((name, words, stem, (w, h)), nk), lot) in enumerate(zip(rows, lots)):
    y = M + r * (CH + G); dr.text((12, y + CH // 2 - 10), str(r + 1), fill=(230, 230, 230), font=font); W.paste(ref, (M + (CW - rw) // 2, y)); line = []
    x0, y0 = C[name]; box = (x0, y0, x0 + w, y0 + h)
    for i, ki in enumerate(lot):
        k, d = kinds[ki]; p = f'{d}/{stem}'; im = Image.open(p).convert('RGB').crop(box)
        W.paste(im, (M + (i + 1) * (CW + G) + (CW - w) // 2, y + (CH - h) // 2)); line.append(f"{LET[i]} = {k} ({p}, sha256 {hashlib.sha256(open(p, 'rb').read()).hexdigest()[:16]})")
    key.append(f"row {r + 1}: {words}, crop {box}{' NULL ROW (one kind in both cells)' if nk is not None else ''}: " + '; '.join(line))
    dr.text((M, f + 20 * r), f"Row {r + 1}: {words}.", fill=(170, 170, 170), font=small)
dr.text((M, f + 20 * len(rows)), "Sal, rough. R: a copy of F1's laughing mouth, the same in every row. A and B: in an order drawn by lot anew in every row. Every cell of A and B is the still's own px, not scaled.", fill=(170, 170, 170), font=small)
W.save(out); open(keyf, 'w').write('\n'.join(key) + '\n'); cc = out[:-4] + '_copy_cuts.png'; cut.save(cc)
print(out, W.size, os.path.getsize(out), hashlib.sha256(open(out, 'rb').read()).hexdigest(), cc, cut.size, os.path.getsize(cc), hashlib.sha256(open(cc, 'rb').read()).hexdigest())
