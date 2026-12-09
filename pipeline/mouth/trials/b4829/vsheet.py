#!/usr/bin/env python3
"""vsheet.py <out.png> <key.txt> <kind>=<laugh stills dir>,<spoken stills dir> <kind>=<laugh stills dir>,<spoken stills dir>: B4829 (4) / B4877, one sheet by
lot for two blind readers, Vince, film alone. Rows that hold both kinds: the laugh's peak close (13.3 degrees upright), the laugh's peak at 26.3 degrees
upright, the laugh's peak from the seat, the spoken frame close (C6.10 frame 14, 13.3 degrees upright). One null row (one kind in both cells, which kind
by lot): the spoken frame at 26.3 degrees upright, a view no other row holds. Every cell of A and B is the still's own px, not scaled, in its cell's
middle (as vsheet5.py laid them): close 600 x 270 px, 26.3 degrees 300 x 135 px, from the seat 150 x 67 px. The null row's place among the five rows is drawn by lot. Columns: R, a copy of F2's laughing mouth (/tmp/apcopy/F2.png,
a copy made in /tmp, never the approved file; crop 1650,480,1940,648, the same px in every row), then A and B. The lot (os.urandom): of the four rows that
hold both kinds, each kind stands at A in two and at B in two (an even share); which two is drawn. On the sheet stand only R, A, B, the row numbers and a
foot that names the rows' views and no kind (B2676). The key (which kind stands where, each still's path and sha256, the tally counted from the rows as
composed) goes to <key.txt> alone and is never committed. Beside the sheet: <out less .png>_copy_cuts.png, the copy's cut at its own px (290 x 168)."""
import sys, os, random, hashlib
from PIL import Image, ImageDraw, ImageFont
out, keyf = sys.argv[1:3]; kinds = [a.split('=', 1) for a in sys.argv[3:5]]; kinds = [(k, v.split(',')) for k, v in kinds]; LET = 'AB'
VIEWS = {'laugh6': ("the laugh's peak, close (13.3 degrees upright)", 0, 'vince_film_seat6_laugh.png', (170, 485, 770, 755), 1),
         'laugh3': ("the laugh's peak at 26.3 degrees upright", 0, 'vince_film_seat_laugh.png', (355, 512, 655, 647), 1),
         'laugh1': ("the laugh's peak from the seat", 0, 'vince_film_seat1_laugh.png', (453, 522, 603, 589), 1),
         'spoken6': ("the spoken frame, close (13.3 degrees upright)", 1, 'vince_film_seat6_C610f14.png', (268, 535, 868, 805), 1),
         'spoken3': ("the spoken frame at 26.3 degrees upright", 1, 'vince_film_seat_C610f14.png', (404, 538, 704, 673), 1)}
rng = random.Random(int.from_bytes(os.urandom(8), 'big'))
both = ['laugh6', 'laugh3', 'laugh1', 'spoken6']; firstA = set(rng.sample(both, 2))          # the rows where kinds[0] stands at A
rows = [(v, [kinds[0], kinds[1]] if v in firstA else [kinds[1], kinds[0]]) for v in both]
nk = kinds[rng.randrange(2)]; rows.insert(rng.randrange(5), ('spoken3', [nk, nk]))
CW, CH, M, G = 600, 270, 44, 12
W = Image.new('RGB', (M + 3 * (CW + G) + M - G, M + len(rows) * (CH + G) + M - G + 20 * len(rows) + 30), (24, 24, 28)); dr = ImageDraw.Draw(W)
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 20); small = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
except Exception: font = small = ImageFont.load_default()
cut = Image.open('/tmp/apcopy/F2.png').convert('RGB').crop((1650, 480, 1940, 648)); rw = int(round(290 * CH / 168)); ref = cut.resize((rw, CH), Image.LANCZOS)
for i, c in enumerate('R' + LET): dr.text((M + i * (CW + G) + CW // 2 - 6, 12), c, fill=(230, 230, 230), font=font)
key = []; tally = {k: {'A': 0, 'B': 0} for k, _ in kinds}
for r, (v, order) in enumerate(rows):
    n, j, fn, box, sc = VIEWS[v]; y = M + r * (CH + G); dr.text((12, y + CH // 2 - 10), str(r + 1), fill=(230, 230, 230), font=font); W.paste(ref, (M + (CW - rw) // 2, y)); line = []
    for i, (k, st) in enumerate(order):
        p = os.path.join(st[j], fn); im = Image.open(p).convert('RGB').crop(box)
        if sc != 1: im = im.resize((im.size[0] * sc, im.size[1] * sc), Image.LANCZOS)
        W.paste(im, (M + (i + 1) * (CW + G) + (CW - im.size[0]) // 2, y + (CH - im.size[1]) // 2)); line.append(f"{LET[i]} = {k} ({p}, sha256 {hashlib.sha256(open(p, 'rb').read()).hexdigest()[:16]})")
        if order[0][0] != order[1][0]: tally[k][LET[i]] += 1
    key.append(f"row {r + 1}: film, {n}, crop {box}" + (" NULL ROW (one kind in both cells)" if order[0][0] == order[1][0] else "") + ": " + '; '.join(line))
    dr.text((M, W.size[1] - 20 * len(rows) - 26 + 20 * r), f"Row {r + 1}: {n}.", fill=(170, 170, 170), font=small)
dr.text((M, W.size[1] - 24), "Vince, film. R: a copy of F2's laughing mouth, the same in every row. A and B: in an order drawn by lot. Every cell of A and B is the still's own px, not scaled.", fill=(170, 170, 170), font=small)
W.save(out); cc = out[:-4] + '_copy_cuts.png'; cut.save(cc)
key.append("tally, counted from the rows as composed (the four rows that hold both kinds): " + '; '.join(f"{k} at A in {t['A']}, at B in {t['B']}" for k, t in tally.items()))
key.append(f"sheet {out}: {os.path.getsize(out)} B, {W.size[0]} x {W.size[1]} px, sha256 {hashlib.sha256(open(out, 'rb').read()).hexdigest()}")
key.append(f"the copy's cut {cc}: {os.path.getsize(cc)} B, sha256 {hashlib.sha256(open(cc, 'rb').read()).hexdigest()}")
open(keyf, 'w').write('\n'.join(key) + '\n'); print(out, W.size, os.path.getsize(out), cc, os.path.getsize(cc))
