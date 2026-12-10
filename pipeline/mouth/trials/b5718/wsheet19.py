#!/usr/bin/env python3
"""wsheet19.py <out.png> <key.txt>: the lead's B5739 (b5718/WORDS_sheet19.md, pushed before this tool): ONE sheet for the blind readers, Vince, film, the
widest speech close alone, three rows. wsheet18.py with one row more (a same-picture row) and nothing else changed. Two kinds, "the new build" (the scratch
film file VT102f, sha256 20dd89b6...) and "the carried trial" (the film file VT101f, 80d6a64d...); stills v102B_f13 and v101B_f13,
vince_film_cam_aaWidest.png, as drawn; no new draw. The cell is 720 x 450 px of the still at the still's own px, NOT scaled, no filter.
The lot (os.urandom): which kind stands at A in the first row of both kinds (the second holds the two the other way round); which kind stands twice in
the same-picture row (0 px differ, checked here); where that row stands among the three. On the sheet stand only A, B, the row numbers and a foot that
names the rows' view, the scale and three questions, and no kind. The key goes to <key.txt> alone and is never committed or pushed."""
import sys, os, random, hashlib, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont
out, keyf = sys.argv[1:3]; assert not os.path.exists(out) and not os.path.exists(keyf), 'the sheet or the key is there already: the lot is run once'
LET = 'AB'; LIT = '/dev/shm/mi/lit'; FN = 'vince_film_cam_aaWidest.png'; Z = math.tan(math.radians(35)) / math.tan(math.radians(6.65)); CW, CH, M, G = 720, 450, 44, 12
x0, y0, x1, y1 = [int(v) for v in np.load(f'{LIT}/shares_cull/wide.film.fitted.npz')['box']]; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
bx, by = int(round(640 + (cx - 640) * Z)), int(round(360 + (cy - 360) * Z)); top = min(max(by - CH // 2, 0), 720 - CH); box = (bx - CW // 2, top, bx + CW // 2, top + CH)
for (ax, ay, bx_, by_) in ((577, 551, 608, 572), (699, 558, 729, 573)): assert box[0] <= ax and bx_ < box[2] and box[1] <= ay and by_ < box[3], (box, 'a place of the change lies outside the crop')
NB, CT = 'the new build', 'the carried trial'; DIRS = {NB: 'v102B_f13', CT: 'v101B_f13'}; VIEW = "the widest speech, close (13.3 degrees upright); the still's own px, not scaled"
full = {k: np.asarray(Image.open(f'{LIT}/{d}/{FN}').convert('RGB')) for k, d in DIRS.items()}; assert all(a.shape == (720, 1280, 3) for a in full.values())
dall = (full[NB] != full[CT]).any(2); inside = int(dall[box[1]:box[3], box[0]:box[2]].sum()); print('px that differ between the two kinds: in the whole still', int(dall.sum()), '; in the crop', inside, '; crop', box)
if inside == 0: sys.exit('the two kinds differ in 0 px of the crop: no sheet is laid')
assert inside == int(dall.sum()), 'px differ outside the crop'
rng = random.Random(int.from_bytes(os.urandom(8), 'big')); first = [NB, CT] if rng.randrange(2) else [CT, NB]; rows = [(first, ''), (first[::-1], ' THE CHANGED-SIDES ROW (the other row of both kinds the other way round)')]; tk = (NB, CT)[rng.randrange(2)]; rows.insert(rng.randrange(3), ([tk, tk], ' THE SAME-PICTURE ROW (one kind in both cells)'))
FOOT = 20 * len(rows) + 114; W = Image.new('RGB', (M + 2 * (CW + G) + M - G, M + len(rows) * (CH + G) + M - G + FOOT), (24, 24, 28)); dr = ImageDraw.Draw(W)
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 20); small = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
except Exception: font = small = ImageFont.load_default()
for i, c in enumerate(LET): dr.text((M + i * (CW + G) + CW // 2 - 6, 12), c, fill=(230, 230, 230), font=font)
key = []; fy = W.size[1] - FOOT - 6
for r, (order, mark) in enumerate(rows):
    y = M + r * (CH + G); dr.text((12, y + CH // 2 - 10), str(r + 1), fill=(230, 230, 230), font=font); line = []; cells = []
    for i, k in enumerate(order):
        p = f'{LIT}/{DIRS[k]}/{FN}'; im = Image.open(p).convert('RGB').crop(box); assert im.size == (CW, CH), im.size; W.paste(im, (M + i * (CW + G), y)); cells.append(np.asarray(im))
        line.append(f"{LET[i]} = {k} ({p}, sha256 {hashlib.sha256(open(p, 'rb').read()).hexdigest()[:16]})")
    nd = int((cells[0] != cells[1]).any(2).sum()); assert nd == (0 if order[0] == order[1] else inside)
    key.append(f"row {r + 1}: film, {VIEW}, crop {box}, drawn at 1x" + mark + f"; px of the cell that differ between A and B: {nd}: " + '; '.join(line))
    dr.text((M, fy + 20 * r), f"Row {r + 1}: film, {VIEW}.", fill=(170, 170, 170), font=small)
dr.text((M, fy + 20 * len(rows) + 6), "Vince, film. A and B: in an order drawn by lot. Asked of each row:", fill=(200, 200, 200), font=small)
dr.text((M, fy + 20 * len(rows) + 26), "(1) Is a small grey patch told between the lower gum and the lip at either end of the lower row of teeth, in A, in B? Where?", fill=(200, 200, 200), font=small)
dr.text((M, fy + 20 * len(rows) + 46), "(2) Does one cell of the row hold anything the other cell does not? What, and where?", fill=(200, 200, 200), font=small)
dr.text((M, fy + 20 * len(rows) + 66), "(3) Which cell of the row would you choose, A, B, or do you see no difference? If one is the worse, by what, and where?", fill=(200, 200, 200), font=small)
W.save(out)
key.append("the new build: the scratch film file VT102f, sha256 20dd89b6b85da7e3990392445940320868886a87f20d7dc11e2a7e753ac7c512 (VT101f with the rest place of 8 gums rows moved 0.75 mm along their own normals; not carried, not placed, not named). the carried trial: the film file VT101f, sha256 80d6a64de552d63a90596689a92128d4572f10631faaa67802e9c8c9cdf3767e (carried on agent/mouth-inside-carried; not placed, not named, not offered).")
key.append(f"sheet {out}: {os.path.getsize(out)} B, {W.size[0]} x {W.size[1]} px, sha256 {hashlib.sha256(open(out, 'rb').read()).hexdigest()}")
open(keyf, 'w').write('\n'.join(key) + '\n'); print(out, W.size, os.path.getsize(out))
