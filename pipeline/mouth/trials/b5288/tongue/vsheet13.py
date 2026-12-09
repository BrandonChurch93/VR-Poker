#!/usr/bin/env python3
"""vsheet13.py <out.png> <key.txt> <kind>=<seat stills dir>,<close stills dir> <kind>=<seat stills dir>,<close stills dir>: the lead's B5370 (6): ONE
sheet by lot for two blind readers, Vince, film alone. Rows that hold both kinds (four): the laugh's peak close, the laugh's peak from the seat, the
widest speech close, the widest speech from the seat. One row is shown twice: one of the four views, drawn by lot, stands a second time with ONE kind in
both cells (which kind by lot; both cells the same picture px for px, checked here); its place among the five rows is drawn by lot.
The stills are the page's lit stills from seat 1's eye (0, 1.25, 0.898) and aim (-0.859, 1.23, 0) at 1280 x 720 (drawlit93.sh / drawlit94c.sh):
  from the seat: the upright angle 70 degrees (the page's own camera); the cell is 240 x 150 px of the still drawn 3 times their size as whole px
                 (nearest; 720 x 450), because the mouth stands about 100 px wide there;
  close:         the same eye and aim at 13.3 degrees upright; the cell is 720 x 450 px of the still, the still's own px, not scaled.
The crop's middle is the middle of the mask's box of that pose (shares_cull/<pose>.film.fitted.npz, B5266's), carried to the close still by the two
angles (times tan 35 / tan 6.65 about the still's middle).
Columns: R, then A and B. R in a laugh's row: a copy of F2's laughing mouth (/dev/shm/mi/apcopy/F2.png, a copy made in /dev/shm by cp (B5411 (2)), never the approved
file; crop 1650,480,1940,648, 290 x 168 px, drawn 720 x 417 px by Lanczos). R in a speech row: empty; there is no copy of that face, and the foot says so.
The lot (os.urandom): of the four rows that hold both kinds, each kind stands at A in two and at B in two; which two is drawn. On the sheet stand only
R, A, B, the row numbers and a foot that names the rows' views and no kind (B2676). The key goes to <key.txt> alone and is never committed or pushed.
Beside the sheet: <out less .png>_copy_cuts.png, the copy's cut at its own px (290 x 168)."""
import sys, os, random, hashlib, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont
out, keyf = sys.argv[1:3]; kinds = [(a.split('=', 1)[0], a.split('=', 1)[1].split(',')) for a in sys.argv[3:5]]; LET = 'AB'; LIT = '/dev/shm/mi/lit'
Z = math.tan(math.radians(35)) / math.tan(math.radians(6.65)); CW, CH, M, G = 720, 450, 44, 12; VIEWS = {}
for p, pn, fn, hasR in (('laugh', "the laugh's peak", 'vince_film_cam_laugh.png', True), ('wide', 'the widest speech', 'vince_film_cam_aaWidest.png', False)):
    x0, y0, x1, y1 = [int(v) for v in np.load(f'{LIT}/shares_cull/{p}.film.fitted.npz')['box']]; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    bx, by = int(round(640 + (cx - 640) * Z)), int(round(360 + (cy - 360) * Z)); top = min(max(by - CH // 2, 0), 720 - CH)
    VIEWS[p + 'C'] = (f"film, {pn}, close (13.3 degrees upright); the still's own px" + ("" if hasR else "; no copy of this face stands at R"), 1, fn, (bx - CW // 2, top, bx + CW // 2, top + CH), 1, hasR)
    sx, sy = int(round(cx)), int(round(cy)); VIEWS[p + 'S'] = (f"film, {pn}, from the seat (70 degrees upright); each px of the still drawn 3 times its size" + ("" if hasR else "; no copy of this face stands at R"), 0, fn, (sx - 120, sy - 75, sx + 120, sy + 75), 3, hasR)
rng = random.Random(int.from_bytes(os.urandom(8), 'big'))
both = ['laughC', 'laughS', 'wideC', 'wideS']; firstA = set(rng.sample(both, 2))          # the rows where kinds[0] stands at A
rows = [(v, [kinds[0], kinds[1]] if v in firstA else [kinds[1], kinds[0]]) for v in both]; rng.shuffle(rows)
nk = kinds[rng.randrange(2)]; rows.insert(rng.randrange(5), (both[rng.randrange(4)], [nk, nk]))
RY = [M + r * (CH + G) for r in range(len(rows))]
W = Image.new('RGB', (M + 3 * (CW + G) + M - G, M + len(rows) * (CH + G) + M - G + 20 * len(rows) + 30), (24, 24, 28)); dr = ImageDraw.Draw(W)
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 20); small = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
except Exception: font = small = ImageFont.load_default()
cut = Image.open('/dev/shm/mi/apcopy/F2.png').convert('RGB').crop((1650, 480, 1940, 648)); rh = int(round(168 * CW / 290)); ref = cut.resize((CW, rh), Image.LANCZOS)
for i, c in enumerate('R' + LET): dr.text((M + i * (CW + G) + CW // 2 - 6, 12), c, fill=(230, 230, 230), font=font)
key = []; tally = {k: {'A': 0, 'B': 0} for k, _ in kinds}
for r, (v, order) in enumerate(rows):
    n, di, fn, box, k_, hasR = VIEWS[v]; y = RY[r]; dr.text((12, y + CH // 2 - 10), str(r + 1), fill=(230, 230, 230), font=font); line = []; cells = []
    if hasR: W.paste(ref, (M, y + (CH - rh) // 2))
    for i, (k, st) in enumerate(order):
        p = os.path.join(st[di], fn); im = Image.open(p).convert('RGB').crop(box)
        if k_ != 1: im = im.resize((im.size[0] * k_, im.size[1] * k_), Image.NEAREST)
        assert im.size == (CW, CH), im.size; W.paste(im, (M + (i + 1) * (CW + G), y)); cells.append(np.asarray(im)); line.append(f"{LET[i]} = {k} ({p}, sha256 {hashlib.sha256(open(p, 'rb').read()).hexdigest()[:16]})")
        if order[0][0] != order[1][0]: tally[k][LET[i]] += 1
    nd = int((cells[0] != cells[1]).any(2).sum())
    key.append(f"row {r + 1}: {n}, crop {box}, drawn at {k_}x" + (" THE ROW SHOWN TWICE (one kind in both cells)" if order[0][0] == order[1][0] else "") + f"; px of the cell that differ between A and B: {nd}: " + '; '.join(line))
    dr.text((M, W.size[1] - 20 * len(rows) - 26 + 20 * r), f"Row {r + 1}: {n}.", fill=(170, 170, 170), font=small)
dr.text((M, W.size[1] - 24), "Vince. R: a copy of F2's laughing mouth, in the laugh's rows alone. A and B: in an order drawn by lot.", fill=(170, 170, 170), font=small)
W.save(out); cc = out[:-4] + '_copy_cuts.png'; cut.save(cc)
key.append("tally, counted from the rows as composed (the four rows that hold both kinds): " + '; '.join(f"{k} at A in {t['A']}, at B in {t['B']}" for k, t in tally.items()))
key.append(f"sheet {out}: {os.path.getsize(out)} B, {W.size[0]} x {W.size[1]} px, sha256 {hashlib.sha256(open(out, 'rb').read()).hexdigest()}")
key.append(f"the copy's cut {cc}: {os.path.getsize(cc)} B, {cut.size[0]} x {cut.size[1]} px, sha256 {hashlib.sha256(open(cc, 'rb').read()).hexdigest()}; the copy /dev/shm/mi/apcopy/F2.png sha256 {hashlib.sha256(open('/dev/shm/mi/apcopy/F2.png', 'rb').read()).hexdigest()}")
open(keyf, 'w').write('\n'.join(key) + '\n'); print(out, W.size, os.path.getsize(out), cc, os.path.getsize(cc))
