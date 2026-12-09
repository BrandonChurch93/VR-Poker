#!/usr/bin/env python3
"""holdsheet.py <out.png> <key.txt> <kind>=<film stills dir>,<rough stills dir> <kind>=<film stills dir>,<rough stills dir>: the lead's B4881 (5), ONE blind
sheet for two readers: Sal's one fit with the jaw's reading held against the same pair fitted without the hold. Rows that hold both kinds: the laugh's
peak (the game's take F1.03, frame 124, night.first) close (13.3 degrees upright) and from the seat, on film and on rough. One null row (one kind in both
cells, which kind by lot): film, the laugh's peak at 26.3 degrees upright, a view no other row holds; its place among the five rows is drawn by lot.
Stills by /tmp/mi/partsdraw.sh (proofP.mjs --parts), 1,080 px. Every cell of A and B is the still's own px, not scaled, in its cell's middle: close
600 x 270 px, from the seat and 26.3 degrees 300 x 135 px. The crop of a row is set once, for both kinds, about the middle of the box of the mouth's
paints (the upper row's and the lower row's alone: the tongue's colour also stands on his clothes) in the FIRST named kind's parts still. Columns: R, a copy of F1's laughing mouth (/tmp/apcopy/F1.png, a copy
made in /tmp, never the approved file; crop 1630,470,1900,600, the same px in every row, enlarged from 270 x 130 to 561 x 270 px by Lanczos), then A and
B. The lot (os.urandom): on each tier's two rows each kind stands at A in one and at B in one, so over the four rows each kind stands at A in two and at
B in two (an even share); which is drawn. On the sheet stand only R, A, B, the row numbers and a foot that names the rows' views and no kind (B2676).
The key (which kind stands where, each still's path and sha256, the tally counted from the rows as composed) goes to <key.txt> alone, is never committed
and goes to the lead alone. Beside the sheet: <out less .png>_copy_cuts.png, the copy's cut at its own px (270 x 130)."""
import sys, os, random, hashlib, numpy as np
from PIL import Image, ImageDraw, ImageFont
out, keyf = sys.argv[1:3]; kinds = [a.split('=', 1) for a in sys.argv[3:5]]; kinds = [(k, v.split(',')) for k, v in kinds]; LET = 'AB'
for a in sys.argv[1:]:
    for p in a.split('=')[-1].split(','):
        if '/references/approved/' in os.path.realpath(p) + '/': sys.exit('STOPPED: a file under references/approved is named')
ROWS = [('film', "film, the laugh's peak, close (13.3 degrees upright)", 0, 'sal_film_seat6_F1.03_f124.png', (600, 270)),
        ('film', "film, the laugh's peak from the seat", 0, 'sal_film_seat1_F1.03_f124.png', (300, 135)),
        ('rough', "rough, the laugh's peak, close (13.3 degrees upright)", 1, 'sal_rough_seat6_F1.03_f124.png', (600, 270)),
        ('rough', "rough, the laugh's peak from the seat", 1, 'sal_rough_seat1_F1.03_f124.png', (300, 135))]
NULL = ('film', "film, the laugh's peak at 26.3 degrees upright", 0, 'sal_film_seat_F1.03_f124.png', (300, 135))
rng = random.Random(int.from_bytes(os.urandom(8), 'big'))
lots = []
for t in ('film', 'rough'):
    a = rng.sample([0, 1], 2); lots += [a, a[::-1]] if rng.randrange(2) else [a[::-1], a]
rows = list(zip(ROWS, lots)); nk = rng.randrange(2); rows.insert(rng.randrange(5), (NULL, [nk, nk]))
def crop_of(stem, d, w, h):
    m = np.array(Image.open(f"{d}/{stem[:-4]}.parts.png").convert('RGB')).astype(int); hit = np.zeros(m.shape[:2], bool)
    for c in ((255, 15, 19), (156, 221, 86)): hit |= np.abs(m - np.array(c)).max(axis=2) < 14
    ys, xs = np.nonzero(hit); cx, cy = (xs.min() + xs.max()) // 2, (ys.min() + ys.max()) // 2
    return (int(cx - w // 2), int(cy - h // 2), int(cx - w // 2 + w), int(cy - h // 2 + h))
CW, CH, M, G = 600, 270, 44, 12
W = Image.new('RGB', (M + 3 * (CW + G) + M - G, M + len(rows) * (CH + G) + M - G + 20 * len(rows) + 30), (24, 24, 28)); dr = ImageDraw.Draw(W)
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 20); small = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
except Exception: font = small = ImageFont.load_default()
cut = Image.open('/tmp/apcopy/F1.png').convert('RGB').crop((1630, 470, 1900, 600)); rw = int(round(270 * CH / 130)); ref = cut.resize((rw, CH), Image.LANCZOS)
for i, c in enumerate('R' + LET): dr.text((M + i * (CW + G) + CW // 2 - 6, 12), c, fill=(230, 230, 230), font=font)
f = M + len(rows) * (CH + G) + 6; key = []; tally = {k: [0, 0] for k, _ in kinds}
for r, ((tier, words, j, stem, (w, h)), lot) in enumerate(rows):
    y = M + r * (CH + G); dr.text((12, y + CH // 2 - 10), str(r + 1), fill=(230, 230, 230), font=font); W.paste(ref, (M + (CW - rw) // 2, y)); line = []
    box = crop_of(stem, kinds[0][1][j], w, h); null = lot[0] == lot[1]
    for i, ki in enumerate(lot):
        k, ds = kinds[ki]; p = f'{ds[j]}/{stem}'; im = Image.open(p).convert('RGB').crop(box)
        W.paste(im, (M + (i + 1) * (CW + G) + (CW - w) // 2, y + (CH - h) // 2)); line.append(f"{LET[i]} = {k} ({p}, sha256 {hashlib.sha256(open(p, 'rb').read()).hexdigest()[:16]})")
        if not null: tally[k][i] += 1
    key.append(f"row {r + 1}: {words}, crop {box}{' NULL ROW (one kind in both cells)' if null else ''}: " + '; '.join(line))
    dr.text((M, f + 20 * r), f"Row {r + 1}: {words}.", fill=(170, 170, 170), font=small)
dr.text((M, f + 20 * len(rows)), "Sal. R: a copy of F1's laughing mouth, the same in every row. A and B: in an order drawn by lot. Every cell of A and B is the still's own px, not scaled.", fill=(170, 170, 170), font=small)
W.save(out); cc = out[:-4] + '_copy_cuts.png'; cut.save(cc)
key.append("tally, counted from the rows as composed (the four rows that hold both kinds): " + '; '.join(f"{k} at A in {a}, at B in {b}" for k, (a, b) in tally.items()))
for p in (out, cc): key.append(f"{p}: {os.path.getsize(p)} B, {Image.open(p).size[0]} x {Image.open(p).size[1]} px, sha256 {hashlib.sha256(open(p, 'rb').read()).hexdigest()}")
open(keyf, 'w').write('\n'.join(key) + '\n'); print(out, W.size, os.path.getsize(out), cc, os.path.getsize(cc))
