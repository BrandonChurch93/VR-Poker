#!/usr/bin/env python3
"""lsheet17.py <out.png> <key.txt>: the lead's B5718 (3) (b5718/WORDS_sheet17.md, pushed before this tool): ONE sheet by lot for the blind readers, Vince, film,
the laugh's peak alone. b5695/vsheet16.py with two views in place of four, four rows in place of six, a check before the lay and the key's last lines
changed; crops, cells, the foot's three questions and the lot's way as they were.
Two rows hold two kinds, "the trial" (the carried film file VT101f, sha256 80d6a64d...) and "the base" (the film file VT99f, 8d1974f4), one view each:
  film, the laugh's peak, close (13.3 degrees)       the base v99B_f13 (draw3.sh's), the trial v101B_f13 (draws101.sh's)
  film, the laugh's peak, from the seat (70)         the base v99B_f70 (draw3.sh's), the trial v101B_f70 (draws101.sh's)
Two rows more, both by lot: a SAME-PICTURE row (one of the two views with ONE kind in both cells, the same picture px for px, checked here) and a
CHANGED-SIDES row (one of the two views again with A and B the other way round). The four rows' order is drawn by lot.
The stills are the page's lit stills from seat 1's eye (0, 1.25, 0.898) and aim (-0.859, 1.23, 0) at 1280 x 720 (drawlit94c.sh, the base tree b581e6db):
  from the seat: the upright angle 70 degrees; the cell is 240 x 150 px of the still, each px drawn 3 times its size as whole px (nearest; 720 x 450; no
                 smoothing);
  close:         the same eye and aim at 13.3 degrees upright; the cell is 720 x 450 px of the still, the still's own px, NOT scaled, no filter.
The crop's middle is the middle of the mask's box of the pose (shares_cull/laugh.film.fitted.npz), carried to the close still by the two angles. No R
column: no copy of an approved face is used. No new draw. The scratch file VT102f is on no row (its laugh stills are VT101f's byte for byte).
The lot (os.urandom): the trial stands at A in one of the two rows that hold both kinds and at B in the other; which is drawn. On the sheet stand only A,
B, the row numbers and a foot that names the rows' views, the scale and the three questions, and no kind. The key goes to <key.txt> alone and is never
committed or pushed. A row of both kinds whose cells differ in 0 px is said in the key (a same-picture row by nature, not by lot).
(A slip: the commit e375d9a7 that pushed the words says it holds this tool too; my maker stopped on a count of its own and the tool came one commit later,
still before any run.)"""
import sys, os, random, hashlib, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont
out, keyf = sys.argv[1:3]; assert not os.path.exists(out) and not os.path.exists(keyf), 'the sheet or the key is there already: the lot is run once'; LET = 'AB'; LIT = '/dev/shm/mi/lit'
Z = math.tan(math.radians(35)) / math.tan(math.radians(6.65)); CW, CH, M, G = 720, 450, 44, 12
def crops(p):
    x0, y0, x1, y1 = [int(v) for v in np.load(f'{LIT}/shares_cull/{p}.film.fitted.npz')['box']]; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    bx, by = int(round(640 + (cx - 640) * Z)), int(round(360 + (cy - 360) * Z)); top = min(max(by - CH // 2, 0), 720 - CH); sx, sy = int(round(cx)), int(round(cy))
    return (bx - CW // 2, top, bx + CW // 2, top + CH), (sx - 120, sy - 75, sx + 120, sy + 75)
cl, sl = crops('laugh'); TR, BA = 'the trial', 'the base'; OWN = "the still's own px, not scaled"; X3 = "each px of the still drawn 3 times its size (nearest)"
VIEWS = {  # name: (words, file name, crop, times, {kind: stills dir})
 'laughC': (f"the laugh's peak, close (13.3 degrees upright); {OWN}", 'vince_film_cam_laugh.png', cl, 1, {TR: 'v101B_f13', BA: 'v99B_f13'}),
 'laughS': (f"the laugh's peak, from the seat (70 degrees upright); {X3}", 'vince_film_cam_laugh.png', sl, 3, {TR: 'v101B_f70', BA: 'v99B_f70'})}
pre = {v: int((np.asarray(Image.open(f"{LIT}/{d[TR]}/{fn}").convert('RGB').crop(b)) != np.asarray(Image.open(f"{LIT}/{d[BA]}/{fn}").convert('RGB').crop(b))).any(2).sum()) for v, (n_, fn, b, k__, d) in VIEWS.items()}; print('px of the crop that differ between the two kinds, before the lay:', pre)
if not any(pre.values()): sys.exit('both views differ in 0 px: no sheet is laid')
rng = random.Random(int.from_bytes(os.urandom(8), 'big')); both = list(VIEWS); trialA = set(rng.sample(both, 1))
order2 = {v: ([TR, BA] if v in trialA else [BA, TR]) for v in both}
rows = [(v, order2[v], '') for v in both]
tv = both[rng.randrange(2)]; tk = (TR, BA)[rng.randrange(2)]; rows.append((tv, [tk, tk], ' THE SAME-PICTURE ROW (one kind in both cells)'))
sv = both[rng.randrange(2)]; rows.append((sv, order2[sv][::-1], ' THE CHANGED-SIDES ROW (its other row holds the two the other way round)')); rng.shuffle(rows)
RY = [M + r * (CH + G) for r in range(len(rows))]; FOOT = 20 * len(rows) + 114
W = Image.new('RGB', (M + 2 * (CW + G) + M - G, M + len(rows) * (CH + G) + M - G + FOOT), (24, 24, 28)); dr = ImageDraw.Draw(W)
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 20); small = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
except Exception: font = small = ImageFont.load_default()
for i, c in enumerate(LET): dr.text((M + i * (CW + G) + CW // 2 - 6, 12), c, fill=(230, 230, 230), font=font)
key = []; tally = {TR: {'A': 0, 'B': 0}, BA: {'A': 0, 'B': 0}}; fy = W.size[1] - FOOT - 6
for r, (v, order, mark) in enumerate(rows):
    n, fn, box, k_, dirs = VIEWS[v]; y = RY[r]; dr.text((12, y + CH // 2 - 10), str(r + 1), fill=(230, 230, 230), font=font); line = []; cells = []
    for i, k in enumerate(order):
        p = f'{LIT}/{dirs[k]}/{fn}'; im = Image.open(p).convert('RGB').crop(box)
        if k_ != 1: im = im.resize((im.size[0] * k_, im.size[1] * k_), Image.NEAREST)
        assert im.size == (CW, CH), im.size; W.paste(im, (M + i * (CW + G), y)); cells.append(np.asarray(im)); line.append(f"{LET[i]} = {k} ({p}, sha256 {hashlib.sha256(open(p, 'rb').read()).hexdigest()[:16]})")
        if not mark: tally[k][LET[i]] += 1
    nd = int((cells[0] != cells[1]).any(2).sum())
    if order[0] == order[1]: assert nd == 0
    key.append(f"row {r + 1}: film, {n}, crop {box}, drawn at {k_}x" + mark + f"; px of the cell that differ between A and B: {nd}" + (" (BOTH KINDS, yet the same picture px for px: a same-picture row by nature)" if nd == 0 and order[0] != order[1] else "") + ": " + '; '.join(line))
    dr.text((M, fy + 20 * r), f"Row {r + 1}: film, {n}.", fill=(170, 170, 170), font=small)
dr.text((M, fy + 20 * len(rows) + 6), "Vince, film. A and B: in an order drawn by lot. Asked of each cell, A and B, in each row:", fill=(200, 200, 200), font=small)
dr.text((M, fy + 20 * len(rows) + 26), "(1) Is a place inside the opening at either corner of the mouth paler than the hollow around it? Where?", fill=(200, 200, 200), font=small)
dr.text((M, fy + 20 * len(rows) + 46), "(2) Is a small grey patch told between the lower gum and the lip at either end of the lower row of teeth? Where?", fill=(200, 200, 200), font=small)
dr.text((M, fy + 20 * len(rows) + 66), "(3) Is anything in one cell worse than in the other cell of its row? What, and where?", fill=(200, 200, 200), font=small)
W.save(out)
key.append("tally, counted from the rows as composed (the two rows that hold both kinds once): " + '; '.join(f"{k} at A in {t['A']}, at B in {t['B']}" for k, t in tally.items()))
key.append("the trial: the film file VT101f, sha256 80d6a64de552d63a90596689a92128d4572f10631faaa67802e9c8c9cdf3767e (VT99f + 24 colour bytes of 8 lining rows at the corners + 15 colour bytes of 5 lower-teeth rows; carried on agent/mouth-inside-carried by B5710 (4); not placed, not named, not offered). the base: the film file VT99f, sha256 8d1974f4cce4a413b3108f285e6c1b0856231d6f7532f8d1e675cfa61de6b4ce (named to no one).")
key.append(f"sheet {out}: {os.path.getsize(out)} B, {W.size[0]} x {W.size[1]} px, sha256 {hashlib.sha256(open(out, 'rb').read()).hexdigest()}")
open(keyf, 'w').write('\n'.join(key) + '\n'); print(out, W.size, os.path.getsize(out))
