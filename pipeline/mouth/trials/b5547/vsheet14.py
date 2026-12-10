#!/usr/bin/env python3
"""vsheet14.py <out.png> <key.txt>: the lead's B5547 (5): ONE sheet by lot for the blind readers, Vince. vsheet13.py's cells and crops, with other rows.
Four rows hold two kinds, "the trial" and "the base":
  rough, the laugh's peak, close           the trial = VT95r (27ea6640), the base = the carried rough file ad91a0d7   (run95.sh's stills)
  rough, the laugh's peak, from the seat   the same two files                                                          (chainw.sh's stills)
  film, the widest speech, close           the trial = VT96f carried, the base = the made film file 30fd4eeb          (run96.sh's, chain94c.sh's)
  film, the widest speech, from the seat   the same two files                                                          (run96.sh's, chain94.sh's)
Two rows more, both by lot: ONE ROW SHOWN TWICE (one of the four views stands again with ONE kind in both cells, the same picture px for px, checked
here) and ONE PAIR WITH ITS SIDES CHANGED (one of the four views stands again with A and B the other way round). The six rows' order is drawn by lot.
The stills are the page's lit stills from seat 1's eye (0, 1.25, 0.898) and aim (-0.859, 1.23, 0) at 1280 x 720 (drawlit94c.sh):
  from the seat: the upright angle 70 degrees (the page's own camera); the cell is 240 x 150 px of the still, each px drawn 3 times its size as whole
                 px (nearest; 720 x 450; no smoothing);
  close:         the same eye and aim at 13.3 degrees upright; the cell is 720 x 450 px of the still, the still's own px, NOT scaled, no filter.
The crop's middle is the middle of the mask's box of that pose and tier (shares_cull/<pose>.<tier>.fitted.npz), carried to the close still by the two
angles (times tan 35 / tan 6.65 about the still's middle).
Columns: R, then A and B. R in a laugh's row: a copy of F2's laughing mouth (/dev/shm/mi/apcopy/F2.png, a copy made in /dev/shm by cp, never the
approved file; crop 1650,480,1940,648, 290 x 168 px, drawn 720 x 417 px by Lanczos). R in a speech row: empty; there is no copy of that face.
The lot (os.urandom): of the four rows that hold both kinds, the trial stands at A in two and at B in two; which two is drawn. On the sheet stand only
R, A, B, the row numbers and a foot that names the rows' views and no kind. The key goes to <key.txt> alone and is never committed or pushed.
Beside the sheet: <out less .png>_copy_cuts.png, the copy's cut at its own px (290 x 168)."""
import sys, os, random, hashlib, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont
out, keyf = sys.argv[1:3]; LET = 'AB'; LIT = '/dev/shm/mi/lit'
Z = math.tan(math.radians(35)) / math.tan(math.radians(6.65)); CW, CH, M, G = 720, 450, 44, 12
def crops(p, tier):
    x0, y0, x1, y1 = [int(v) for v in np.load(f'{LIT}/shares_cull/{p}.{tier}.fitted.npz')['box']]; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    bx, by = int(round(640 + (cx - 640) * Z)), int(round(360 + (cy - 360) * Z)); top = min(max(by - CH // 2, 0), 720 - CH); sx, sy = int(round(cx)), int(round(cy))
    return (bx - CW // 2, top, bx + CW // 2, top + CH), (sx - 120, sy - 75, sx + 120, sy + 75)
cl, sl = crops('laugh', 'rough'); cw, sw = crops('wide', 'film'); TR, BA = 'the trial', 'the base'
VIEWS = {  # name: (words, file name, crop, times, R?, {kind: stills dir})
 'roughLaughC': ("rough, the laugh's peak, close (13.3 degrees upright); the still's own px", 'vince_rough_cam_laugh.png', cl, 1, True, {TR: 'vt95_3020', BA: 'vt95_3021'}),
 'roughLaughS': ("rough, the laugh's peak, from the seat (70 degrees upright); each px of the still drawn 3 times its size", 'vince_rough_cam_laugh.png', sl, 3, True, {TR: 'vt95w_made', BA: 'vt95w_was'}),
 'filmWideC': ("film, the widest speech, close (13.3 degrees upright); the still's own px; no copy of this face stands at R", 'vince_film_cam_aaWidest.png', cw, 1, False, {TR: 'vt96c_made', BA: 'vt94c_made'}),
 'filmWideS': ("film, the widest speech, from the seat (70 degrees upright); each px of the still drawn 3 times its size; no copy of this face stands at R", 'vince_film_cam_aaWidest.png', sw, 3, False, {TR: 'vt96_made', BA: 'vt94_made'})}
rng = random.Random(int.from_bytes(os.urandom(8), 'big')); both = list(VIEWS); trialA = set(rng.sample(both, 2))
order4 = {v: ([TR, BA] if v in trialA else [BA, TR]) for v in both}
rows = [(v, order4[v], '') for v in both]
tv = both[rng.randrange(4)]; tk = (TR, BA)[rng.randrange(2)]; rows.append((tv, [tk, tk], ' THE ROW SHOWN TWICE (one kind in both cells)'))
sv = both[rng.randrange(4)]; rows.append((sv, order4[sv][::-1], ' THE PAIR WITH ITS SIDES CHANGED (its other row holds the two the other way round)')); rng.shuffle(rows)
RY = [M + r * (CH + G) for r in range(len(rows))]
W = Image.new('RGB', (M + 3 * (CW + G) + M - G, M + len(rows) * (CH + G) + M - G + 20 * len(rows) + 30), (24, 24, 28)); dr = ImageDraw.Draw(W)
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 20); small = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
except Exception: font = small = ImageFont.load_default()
cut = Image.open('/dev/shm/mi/apcopy/F2.png').convert('RGB').crop((1650, 480, 1940, 648)); rh = int(round(168 * CW / 290)); ref = cut.resize((CW, rh), Image.LANCZOS)
for i, c in enumerate('R' + LET): dr.text((M + i * (CW + G) + CW // 2 - 6, 12), c, fill=(230, 230, 230), font=font)
key = []; tally = {TR: {'A': 0, 'B': 0}, BA: {'A': 0, 'B': 0}}
for r, (v, order, mark) in enumerate(rows):
    n, fn, box, k_, hasR, dirs = VIEWS[v]; y = RY[r]; dr.text((12, y + CH // 2 - 10), str(r + 1), fill=(230, 230, 230), font=font); line = []; cells = []
    if hasR: W.paste(ref, (M, y + (CH - rh) // 2))
    for i, k in enumerate(order):
        p = f'{LIT}/{dirs[k]}/{fn}'; im = Image.open(p).convert('RGB').crop(box)
        if k_ != 1: im = im.resize((im.size[0] * k_, im.size[1] * k_), Image.NEAREST)
        assert im.size == (CW, CH), im.size; W.paste(im, (M + (i + 1) * (CW + G), y)); cells.append(np.asarray(im)); line.append(f"{LET[i]} = {k} ({p}, sha256 {hashlib.sha256(open(p, 'rb').read()).hexdigest()[:16]})")
        if not mark: tally[k][LET[i]] += 1
    nd = int((cells[0] != cells[1]).any(2).sum())
    if order[0] == order[1]: assert nd == 0
    key.append(f"row {r + 1}: {n}, crop {box}, drawn at {k_}x" + mark + f"; px of the cell that differ between A and B: {nd}: " + '; '.join(line))
    dr.text((M, W.size[1] - 20 * len(rows) - 26 + 20 * r), f"Row {r + 1}: {n}.", fill=(170, 170, 170), font=small)
dr.text((M, W.size[1] - 24), "Vince. R: a copy of F2's laughing mouth, in the laugh's rows alone. A and B: in an order drawn by lot.", fill=(170, 170, 170), font=small)
W.save(out); cc = out[:-4] + '_copy_cuts.png'; cut.save(cc)
key.append("tally, counted from the rows as composed (the four rows that hold both kinds once): " + '; '.join(f"{k} at A in {t['A']}, at B in {t['B']}" for k, t in tally.items()))
key.append("the trial: rough rows VT95r 27ea6640 (scratch, not carried, not placed, not named); film rows VT96f carried (scratch, the made file of fit96.sh). the base: rough rows the carried rough file ad91a0d7; film rows the made film file 30fd4eeb.")
key.append(f"sheet {out}: {os.path.getsize(out)} B, {W.size[0]} x {W.size[1]} px, sha256 {hashlib.sha256(open(out, 'rb').read()).hexdigest()}")
key.append(f"the copy's cut {cc}: {os.path.getsize(cc)} B, {cut.size[0]} x {cut.size[1]} px, sha256 {hashlib.sha256(open(cc, 'rb').read()).hexdigest()}; the copy /dev/shm/mi/apcopy/F2.png sha256 {hashlib.sha256(open('/dev/shm/mi/apcopy/F2.png', 'rb').read()).hexdigest()}")
open(keyf, 'w').write('\n'.join(key) + '\n'); print(out, W.size, os.path.getsize(out), cc, os.path.getsize(cc))
