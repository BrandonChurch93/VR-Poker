#!/usr/bin/env python3
"""vsheet17.py <out.png> <key.txt>: the lead's B5700 (3) (b5700/WORDS_3.md, pushed before this tool): ONE small sheet by lot for the blind readers, Vince, rough,
the widest speech. b5695/vsheet16.py with the two kinds, the views (two in place of four), the rows (four in place of six) and the foot changed; cells,
crops of the widest speech and the lot's way as they were.
Two rows hold two kinds, "the trial" (the scratch rough file VT95r, sha256 27ea6640...) and "the base" (the carried rough file, sha256 ad91a0d7...):
  rough, the widest speech, close (13.3 degrees)     the trial lmB_r13 (in hand), the base k3_c13 (draws3.sh's)
  rough, the widest speech, from the seat (70)       the trial lmB_r70 (in hand), the base k3_c70 (draws3.sh's)
Two rows more, both by lot: a NULL row (one of the two views with ONE kind in both cells, the same picture px for px, checked here) and a CHANGED-SIDES row
(one of the two views again with A and B the other way round). The four rows' order is drawn by lot.
The stills are the page's lit stills from seat 1's eye (0, 1.25, 0.898) and aim (-0.859, 1.23, 0) at 1280 x 720 (drawlit94c.sh, the base tree b581e6db):
  from the seat: the upright angle 70 degrees; the cell is x 525..764, y 303..452 of the still (240 x 150 px), each px drawn 3 times its size as whole px
                 (nearest; 720 x 450; no smoothing);
  close:         the same eye and aim at 13.3 degrees upright; the cell is x 310..1029, y 240..689 of the still, the still's own px, NOT scaled, no filter.
No R column: no copy of an approved face is used.
The lot (os.urandom): of the two rows that hold both kinds, the trial stands at A in one and at B in the other; which is drawn. On the sheet stand only A, B,
the row numbers and a foot that names the rows' views, the scale and the three questions, and no kind. The key goes to <key.txt> alone and is never
committed or pushed. A row of both kinds whose cells differ in 0 px is said in the key (a same-picture row by nature, not by lot)."""
import sys, os, random, hashlib
import numpy as np
from PIL import Image, ImageDraw, ImageFont
out, keyf = sys.argv[1:3]; LET = 'AB'; LIT = '/dev/shm/mi/lit'; CW, CH, M, G = 720, 450, 44, 12
assert not os.path.exists(out) and not os.path.exists(keyf), "the sheet or the key is there already: the lot is run once"
TR, BA = 'the trial', 'the base'; OWN = "the still's own px, not scaled"; X3 = "each px of the still drawn 3 times its size (nearest)"; FN = 'vince_rough_cam_aaWidest.png'
VIEWS = {  # name: (words, crop, times, {kind: stills dir})
 'wideC': (f"the widest speech, close (13.3 degrees upright); {OWN}", (310, 240, 1030, 690), 1, {TR: 'lmB_r13', BA: 'k3_c13'}),
 'wideS': (f"the widest speech, from the seat (70 degrees upright); {X3}", (525, 303, 765, 453), 3, {TR: 'lmB_r70', BA: 'k3_c70'})}
rng = random.Random(int.from_bytes(os.urandom(8), 'big')); both = list(VIEWS); trialA = set(rng.sample(both, 1))
order2 = {v: ([TR, BA] if v in trialA else [BA, TR]) for v in both}
rows = [(v, order2[v], '') for v in both]
tv = both[rng.randrange(2)]; tk = (TR, BA)[rng.randrange(2)]; rows.append((tv, [tk, tk], ' THE NULL ROW (one kind in both cells)'))
sv = both[rng.randrange(2)]; rows.append((sv, order2[sv][::-1], ' THE CHANGED-SIDES ROW (its other row holds the two the other way round)')); rng.shuffle(rows)
RY = [M + r * (CH + G) for r in range(len(rows))]; FOOT = 20 * len(rows) + 114
W = Image.new('RGB', (M + 2 * (CW + G) + M - G, M + len(rows) * (CH + G) + M - G + FOOT), (24, 24, 28)); dr = ImageDraw.Draw(W)
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 20); small = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
except Exception: font = small = ImageFont.load_default()
for i, c in enumerate(LET): dr.text((M + i * (CW + G) + CW // 2 - 6, 12), c, fill=(230, 230, 230), font=font)
key = []; tally = {TR: {'A': 0, 'B': 0}, BA: {'A': 0, 'B': 0}}; fy = W.size[1] - FOOT - 6
for r, (v, order, mark) in enumerate(rows):
    n, box, k_, dirs = VIEWS[v]; y = RY[r]; dr.text((12, y + CH // 2 - 10), str(r + 1), fill=(230, 230, 230), font=font); line = []; cells = []
    for i, k in enumerate(order):
        p = f'{LIT}/{dirs[k]}/{FN}'; im = Image.open(p).convert('RGB'); assert im.size == (1280, 720), im.size; im = im.crop(box)
        if k_ != 1: im = im.resize((im.size[0] * k_, im.size[1] * k_), Image.NEAREST)
        assert im.size == (CW, CH), im.size; W.paste(im, (M + i * (CW + G), y)); cells.append(np.asarray(im)); line.append(f"{LET[i]} = {k} ({p}, sha256 {hashlib.sha256(open(p, 'rb').read()).hexdigest()[:16]})")
        if not mark: tally[k][LET[i]] += 1
    nd = int((cells[0] != cells[1]).any(2).sum())
    if order[0] == order[1]: assert nd == 0
    key.append(f"row {r + 1}: rough, {n}, crop {box}, drawn at {k_}x" + mark + f"; px of the cell that differ between A and B: {nd}" + (" (BOTH KINDS, yet the same picture px for px: a same-picture row by nature)" if nd == 0 and order[0] != order[1] else "") + ": " + '; '.join(line))
    dr.text((M, fy + 20 * r), f"Row {r + 1}: rough, {n}.", fill=(170, 170, 170), font=small)
dr.text((M, fy + 20 * len(rows) + 6), "Vince, rough. A and B: in an order drawn by lot. Asked of each cell, A and B, in each row:", fill=(200, 200, 200), font=small)
dr.text((M, fy + 20 * len(rows) + 26), "(1) Is a place inside the opening at either corner of the mouth paler than the hollow around it? Where?", fill=(200, 200, 200), font=small)
dr.text((M, fy + 20 * len(rows) + 46), "(2) Is a patch of the tongue of another colour than the tongue around it? Where?", fill=(200, 200, 200), font=small)
dr.text((M, fy + 20 * len(rows) + 66), "(3) Does one cell of the row hold anything the other cell does not? What, and where?", fill=(200, 200, 200), font=small)
W.save(out)
key.append("tally, counted from the rows as composed (the two rows that hold both kinds once): " + '; '.join(f"{k} at A in {t['A']}, at B in {t['B']}" for k, t in tally.items()))
key.append("the trial: the scratch rough file VT95r, sha256 27ea664055b077dc6fd47f2cb89b43271f774f7a633f777f565ff87f50c67c29 (not carried, not placed, not named). the base: the carried rough file, sha256 ad91a0d7e99d875f7379938c4981c598e092433d44a2c48cfe1772d5a2ce6e7e.")
key.append(f"sheet {out}: {os.path.getsize(out)} B, {W.size[0]} x {W.size[1]} px, sha256 {hashlib.sha256(open(out, 'rb').read()).hexdigest()}")
open(keyf, 'w').write('\n'.join(key) + '\n'); print(out, W.size, os.path.getsize(out))
