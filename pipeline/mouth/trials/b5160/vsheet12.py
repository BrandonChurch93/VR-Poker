#!/usr/bin/env python3
"""vsheet12.py <out.png> <key.txt> <kind>=<laugh stills dir>,<speech stills dir> <kind>=<laugh stills dir>,<speech stills dir>: the lead's B5160 (3) /
B5176 (1), ONE sheet by lot for two blind readers, Vince, film rows alone: the one-tooth trial against the carried level trial. Rows that hold both kinds
(four): the laugh's peak close (13.3 degrees upright), the laugh's peak from the seat (26.3), the widest speech shape close, the widest speech shape from
the seat; every cell is the still's own px, not scaled (the laugh: close 600 x 270, from the seat 300 x 135 in its cell's middle; the speech shape,
whose mouth stands about 310 px tall close: close 600 x 400, from the seat 300 x 200 in its cell's middle, so that both rows of teeth stand in the cell). One row is shown twice: one of
the four views, drawn by lot, stands a second time with ONE kind in both cells (which kind by lot); its place among the five rows is drawn by lot.
Columns: R, then A and B. R in a laugh's row: a copy of F2's laughing mouth (/tmp/apcopy/F2.png, a copy made in /tmp, never the approved file; crop
1650,480,1940,648, 290 x 168 px, drawn 466 x 270 px by Lanczos). R in a speech row: empty; there is no copy of that face, and the foot says so.
The lot (os.urandom): of the four rows that hold both kinds, each kind stands at A in two and at B in two; which two is drawn. On the sheet stand only
R, A, B, the row numbers and a foot that names the rows' views and no kind (B2676). The key goes to <key.txt> alone and is never committed or pushed.
Beside the sheet: <out less .png>_copy_cuts.png, the copy's cut at its own px (290 x 168).
The crops, by the SECOND kind's parts' still of that face and view. The laugh: as on sheet 11 (the middle of the lower row's paint; close, the crop's
middle stands 18 px left of and 62 px over it; from the seat, 8 px left of and 31 px over it). The speech shape: the crop's middle is the middle of the
box of the two rows' paints together (upper (255,15,19), lower (156,221,86), within 14 on every channel)."""
import sys, os, random, hashlib
import numpy as np
from PIL import Image, ImageDraw, ImageFont
out, keyf = sys.argv[1:3]; kinds = [(a.split('=', 1)[0], a.split('=', 1)[1].split(',')) for a in sys.argv[3:5]]; LET = 'AB'
def paint(face, view, cols):
    d = kinds[1][1][0 if face == 'laugh' else 1]
    M = np.array(Image.open(os.path.join(d, f'vince_film_{view}_{face}.parts.png')).convert('RGB')).astype(int); m = np.zeros(M.shape[:2], bool)
    for c in cols: m |= np.abs(M - np.array(c)).max(2) < 14
    if face == 'laugh': m[:500] = False; m[800:] = False
    ys, xs = np.nonzero(m); return (int(xs.min()) + int(xs.max())) // 2, (int(ys.min()) + int(ys.max())) // 2
LOW, UP = (156, 221, 86), (255, 15, 19); VIEWS = {}
cx, cy = paint('laugh', 'seat6', [LOW]); bx, by = cx - 18, cy - 62
VIEWS['laugh6'] = ("film, the laugh's peak, close (13.3 degrees upright)", 0, 'vince_film_seat6_laugh.png', (bx - 300, by - 135, bx + 300, by + 135))
cx, cy = paint('laugh', 'seat', [LOW]); bx, by = cx - 8, cy - 31
VIEWS['laugh3'] = ("film, the laugh's peak from the seat (26.3 degrees upright)", 0, 'vince_film_seat_laugh.png', (bx - 150, by - 68, bx + 150, by + 67))
bx, by = paint('aaWidest', 'seat6', [LOW, UP])
VIEWS['speech6'] = ("film, the widest speech shape, close (13.3 degrees upright); no copy of this face stands at R", 1, 'vince_film_seat6_aaWidest.png', (bx - 300, by - 200, bx + 300, by + 200))
bx, by = paint('aaWidest', 'seat', [LOW, UP])
VIEWS['speech3'] = ("film, the widest speech shape from the seat (26.3 degrees upright); no copy of this face stands at R", 1, 'vince_film_seat_aaWidest.png', (bx - 150, by - 100, bx + 150, by + 100))
rng = random.Random(int.from_bytes(os.urandom(8), 'big'))
both = ['laugh6', 'laugh3', 'speech6', 'speech3']; firstA = set(rng.sample(both, 2))          # the rows where kinds[0] stands at A
rows = [(v, [kinds[0], kinds[1]] if v in firstA else [kinds[1], kinds[0]]) for v in both]; rng.shuffle(rows)
nk = kinds[rng.randrange(2)]; rows.insert(rng.randrange(5), (both[rng.randrange(4)], [nk, nk]))
CW, CH, M, G = 600, 270, 44, 12
RH = [CH if VIEWS[v][1] == 0 else 400 for v, _ in rows]; RY = [M + sum(RH[:r]) + r * G for r in range(len(rows))]
W = Image.new('RGB', (M + 3 * (CW + G) + M - G, M + sum(RH) + len(rows) * G + M - G + 20 * len(rows) + 30), (24, 24, 28)); dr = ImageDraw.Draw(W)
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 20); small = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
except Exception: font = small = ImageFont.load_default()
cut = Image.open('/tmp/apcopy/F2.png').convert('RGB').crop((1650, 480, 1940, 648)); rw = int(round(290 * CH / 168)); ref = cut.resize((rw, CH), Image.LANCZOS)
for i, c in enumerate('R' + LET): dr.text((M + i * (CW + G) + CW // 2 - 6, 12), c, fill=(230, 230, 230), font=font)
key = []; tally = {k: {'A': 0, 'B': 0} for k, _ in kinds}
for r, (v, order) in enumerate(rows):
    n, di, fn, box = VIEWS[v]; y = RY[r]; rh = RH[r]; dr.text((12, y + rh // 2 - 10), str(r + 1), fill=(230, 230, 230), font=font); line = []
    if di == 0: W.paste(ref, (M + (CW - rw) // 2, y))
    for i, (k, st) in enumerate(order):
        p = os.path.join(st[di], fn); im = Image.open(p).convert('RGB').crop(box)
        W.paste(im, (M + (i + 1) * (CW + G) + (CW - im.size[0]) // 2, y + (rh - im.size[1]) // 2)); line.append(f"{LET[i]} = {k} ({p}, sha256 {hashlib.sha256(open(p, 'rb').read()).hexdigest()[:16]})")
        if order[0][0] != order[1][0]: tally[k][LET[i]] += 1
    key.append(f"row {r + 1}: {n}, crop {box}, drawn at 1x" + (" THE ROW SHOWN TWICE (one kind in both cells)" if order[0][0] == order[1][0] else "") + ": " + '; '.join(line))
    dr.text((M, W.size[1] - 20 * len(rows) - 26 + 20 * r), f"Row {r + 1}: {n}.", fill=(170, 170, 170), font=small)
dr.text((M, W.size[1] - 24), "Vince. R: a copy of F2's laughing mouth, in the laugh's rows alone. A and B: in an order drawn by lot. A and B are the still's own px, not scaled.", fill=(170, 170, 170), font=small)
W.save(out); cc = out[:-4] + '_copy_cuts.png'; cut.save(cc)
key.append("tally, counted from the rows as composed (the four rows that hold both kinds): " + '; '.join(f"{k} at A in {t['A']}, at B in {t['B']}" for k, t in tally.items()))
key.append(f"sheet {out}: {os.path.getsize(out)} B, {W.size[0]} x {W.size[1]} px, sha256 {hashlib.sha256(open(out, 'rb').read()).hexdigest()}")
key.append(f"the copy's cut {cc}: {os.path.getsize(cc)} B, {cut.size[0]} x {cut.size[1]} px, sha256 {hashlib.sha256(open(cc, 'rb').read()).hexdigest()}")
open(keyf, 'w').write('\n'.join(key) + '\n'); print(out, W.size, os.path.getsize(out), cc, os.path.getsize(cc))
