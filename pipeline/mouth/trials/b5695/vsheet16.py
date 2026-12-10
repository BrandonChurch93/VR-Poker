#!/usr/bin/env python3
"""vsheet16.py <out.png> <key.txt>: the lead's B5695 (3)(b) (b5695/WORDS_b5695.md, pushed before this tool): ONE sheet by lot for the blind readers, Vince, film.
b5660/vsheet15.py with the two kinds, the foot's questions and the key's last lines changed; cells, crops and lot as they were.
Four rows hold two kinds, "the trial" (the scratch film file VT101f, sha256 80d6a64d...) and "the base" (the film file VT99f, 8d1974f4, carried by B5695 (2)),
one view each:
  film, the widest speech, close (13.3 degrees)      the base v99B_f13 (run99.sh's), the trial v101B_f13 (run101.sh's)
  film, the laugh's peak, close (13.3 degrees)       the base v99B_f13 (draw3.sh's), the trial v101B_f13 (draws101.sh's)
  film, the widest speech, from the seat (70)        the base v99B_f70 (draw3.sh's), the trial v101B_f70 (draws101.sh's)
  film, the laugh's peak, from the seat (70)         the base v99B_f70 (draw3.sh's), the trial v101B_f70 (draws101.sh's)
Two rows more, both by lot: a NULL row (one of the four views stands again with ONE kind in both cells, the same picture px for px, checked here) and a
CHANGED-SIDES row (one of the four views stands again with A and B the other way round). The six rows' order is drawn by lot.
The stills are the page's lit stills from seat 1's eye (0, 1.25, 0.898) and aim (-0.859, 1.23, 0) at 1280 x 720 (drawlit94c.sh, the base tree b581e6db):
  from the seat: the upright angle 70 degrees; the cell is 240 x 150 px of the still, each px drawn 3 times its size as whole px (nearest; 720 x 450; no
                 smoothing);
  close:         the same eye and aim at 13.3 degrees upright; the cell is 720 x 450 px of the still, the still's own px, NOT scaled, no filter.
The crop's middle is the middle of the mask's box of that pose (shares_cull/<pose>.film.fitted.npz), carried to the close still by the two angles (times
tan 35 / tan 6.65 about the still's middle). No R column: no copy of an approved face is used.
The lot (os.urandom): of the four rows that hold both kinds, the trial stands at A in two and at B in two; which two is drawn. On the sheet stand only A, B,
the row numbers and a foot that names the rows' views, the scale and the three questions, and no kind. The key goes to <key.txt> alone and is never
committed or pushed. A row of both kinds whose cells differ in 0 px is said in the key (a same-picture row by nature, not by lot)."""
import sys, os, random, hashlib, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont
out, keyf = sys.argv[1:3]; LET = 'AB'; LIT = '/dev/shm/mi/lit'
Z = math.tan(math.radians(35)) / math.tan(math.radians(6.65)); CW, CH, M, G = 720, 450, 44, 12
def crops(p):
    x0, y0, x1, y1 = [int(v) for v in np.load(f'{LIT}/shares_cull/{p}.film.fitted.npz')['box']]; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    bx, by = int(round(640 + (cx - 640) * Z)), int(round(360 + (cy - 360) * Z)); top = min(max(by - CH // 2, 0), 720 - CH); sx, sy = int(round(cx)), int(round(cy))
    return (bx - CW // 2, top, bx + CW // 2, top + CH), (sx - 120, sy - 75, sx + 120, sy + 75)
cw, sw = crops('wide'); cl, sl = crops('laugh'); TR, BA = 'the trial', 'the base'; OWN = "the still's own px, not scaled"; X3 = "each px of the still drawn 3 times its size (nearest)"
VIEWS = {  # name: (words, file name, crop, times, {kind: stills dir})
 'wideC': (f"the widest speech, close (13.3 degrees upright); {OWN}", 'vince_film_cam_aaWidest.png', cw, 1, {TR: 'v101B_f13', BA: 'v99B_f13'}),
 'laughC': (f"the laugh's peak, close (13.3 degrees upright); {OWN}", 'vince_film_cam_laugh.png', cl, 1, {TR: 'v101B_f13', BA: 'v99B_f13'}),
 'wideS': (f"the widest speech, from the seat (70 degrees upright); {X3}", 'vince_film_cam_aaWidest.png', sw, 3, {TR: 'v101B_f70', BA: 'v99B_f70'}),
 'laughS': (f"the laugh's peak, from the seat (70 degrees upright); {X3}", 'vince_film_cam_laugh.png', sl, 3, {TR: 'v101B_f70', BA: 'v99B_f70'})}
rng = random.Random(int.from_bytes(os.urandom(8), 'big')); both = list(VIEWS); trialA = set(rng.sample(both, 2))
order4 = {v: ([TR, BA] if v in trialA else [BA, TR]) for v in both}
rows = [(v, order4[v], '') for v in both]
tv = both[rng.randrange(4)]; tk = (TR, BA)[rng.randrange(2)]; rows.append((tv, [tk, tk], ' THE NULL ROW (one kind in both cells)'))
sv = both[rng.randrange(4)]; rows.append((sv, order4[sv][::-1], ' THE CHANGED-SIDES ROW (its other row holds the two the other way round)')); rng.shuffle(rows)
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
key.append("tally, counted from the rows as composed (the four rows that hold both kinds once): " + '; '.join(f"{k} at A in {t['A']}, at B in {t['B']}" for k, t in tally.items()))
key.append("the trial: the scratch film file VT101f, sha256 80d6a64de552d63a90596689a92128d4572f10631faaa67802e9c8c9cdf3767e (VT99f + 24 colour bytes of 8 lining rows at the corners + 15 colour bytes of 5 lower-teeth rows; not carried, not placed, not named). the base: the film file VT99f, sha256 8d1974f4cce4a413b3108f285e6c1b0856231d6f7532f8d1e675cfa61de6b4ce (carried by B5695 (2); named to no one).")
key.append(f"sheet {out}: {os.path.getsize(out)} B, {W.size[0]} x {W.size[1]} px, sha256 {hashlib.sha256(open(out, 'rb').read()).hexdigest()}")
open(keyf, 'w').write('\n'.join(key) + '\n'); print(out, W.size, os.path.getsize(out))
