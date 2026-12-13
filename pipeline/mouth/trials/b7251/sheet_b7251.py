#!/usr/bin/env python3
"""sheet_b7251.py <out.png> <key.txt> (B7251 (3); WORDS_b7251.md and its addition pushed first; pushed before it runs; run ONCE, the lot drawn once by os.urandom).
ONE sheet for the blind readers: Vince's laugh, frame 46, the seat's own eye; two kinds, the plain and the lift, as drawn by the ONE start (no new draw).
Six rows: rough close, rough seat, film close, film seat (which kind at A by lot), one of those four shown again with its sides changed, one same-picture
row (one kind twice, 0 px differ, checked here); which rows and where they stand by lot. "Seat" is 720 x 448 px of the still at its own px, not scaled,
no filter. "Close" is NOT a close eye (the page's speech bar covers the mouth there): it is the same still's cut of 180 x 112 px at 4 times, nearest.
At the left of each row a copy of the approved laughing mouth (F2's cut, its own px). On the sheet: A, B, row numbers, each row's view, three questions;
no kind, part or place named. This tool prints NO lot: the key goes to <key.txt> alone, which is not opened or printed here or by the builder."""
import sys, os, random, hashlib
import numpy as np
from PIL import Image, ImageDraw, ImageFont
out, keyf = sys.argv[1:3]; assert not os.path.exists(out) and not os.path.exists(keyf), 'the sheet or the key is there already: the lot is run once'
D = '/dev/shm/mi/b7251/draw'; F2 = '/dev/shm/mi/apcopy/F2.png'; PL, LI = 'the plain', 'the lift'; CW, CH, M, G, LW = 720, 448, 44, 12, 290
SEAT = (180, 316, 900, 764); CL = (448, 485, 628, 597); sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()
fn = lambda tier, k: f"{D}/{tier}_f46_c1_seat.{'plain' if k == PL else 'lift5'}.png"
assert sha(F2)[:16] == '3fb0dfb9e2d3dc1d'; ap = Image.open(F2).convert('RGB').crop((1650, 480, 1940, 648)); assert ap.size == (LW, 168)
def cell(tier, k, view):
    im = Image.open(fn(tier, k)).convert('RGB'); assert im.size == (1080, 1080)
    return im.crop(SEAT) if view == 'seat' else im.crop(CL).resize((CW, CH), Image.NEAREST)
VIEWS = [(t, v) for t in ('rough', 'film') for v in ('close', 'seat')]; want = {}
for t in ('rough', 'film'):
    a, b = (np.asarray(Image.open(fn(t, k)).convert('RGB')) for k in (PL, LI)); d = (a != b).any(2); ys, xs = np.nonzero(d)
    ins = lambda bx: int(d[bx[1]:bx[3], bx[0]:bx[2]].sum())
    print(f"{t}: px that differ between the two kinds: in the whole still {int(d.sum())}; in the seat cut {ins(SEAT)}; in the close cut {ins(CL)}; their box x {xs.min() if len(xs) else None}..{xs.max() if len(xs) else None}, y {ys.min() if len(ys) else None}..{ys.max() if len(ys) else None}")
    if d.sum() == 0: sys.exit(f'{t}: the two kinds differ in 0 px: no sheet is laid')
    assert ins(SEAT) == int(d.sum()), 'px differ outside the seat cut'
    for v in ('close', 'seat'): want[(t, v)] = int((np.asarray(cell(t, PL, v)) != np.asarray(cell(t, LI, v))).any(2).sum())
print('px of the cell that differ between the two kinds, a view:', {f'{t} {v}': n for (t, v), n in want.items()})
rng = random.Random(int.from_bytes(os.urandom(8), 'big'))
rows = [(t, v, [PL, LI] if rng.randrange(2) else [LI, PL], '') for t, v in VIEWS]
t, v, o, _ = rows[rng.randrange(4)]; again = (t, v, o[::-1], ' THE CHANGED-SIDES ROW (a row of both kinds shown again the other way round)')
t, v = VIEWS[rng.randrange(4)]; k = (PL, LI)[rng.randrange(2)]; same = (t, v, [k, k], ' THE SAME-PICTURE ROW (one kind twice)')
rows += [again, same]; rng.shuffle(rows)
VW = {'seat': "from the seat (the seat's own eye, 70 degrees); the still's own px, not scaled", 'close': "from the seat, the same still's cut of 180 by 112 px shown at 4 times (nearest, no filter)"}
FOOT = 20 * len(rows) + 120; X0 = M + LW + G; W = Image.new('RGB', (X0 + 2 * (CW + G) - G + M, M + len(rows) * (CH + G) - G + M + FOOT), (24, 24, 28)); dr = ImageDraw.Draw(W)
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 20); small = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
except Exception: font = small = ImageFont.load_default()
dr.text((M + LW // 2 - 90, 12), 'approved picture', fill=(230, 230, 230), font=font)
for i, c in enumerate('AB'): dr.text((X0 + i * (CW + G) + CW // 2 - 6, 12), c, fill=(230, 230, 230), font=font)
key = []; fy = W.size[1] - FOOT - 6
for r, (t, v, order, mark) in enumerate(rows):
    y = M + r * (CH + G); dr.text((12, y + CH // 2 - 10), str(r + 1), fill=(230, 230, 230), font=font); W.paste(ap, (M, y + (CH - 168) // 2)); line = []; cells = []
    for i, k in enumerate(order):
        im = cell(t, k, v); assert im.size == (CW, CH), im.size; W.paste(im, (X0 + i * (CW + G), y)); cells.append(np.asarray(im)); line.append(f"{'AB'[i]} = {k} ({fn(t, k)}, sha256 {sha(fn(t, k))[:16]})")
    nd = int((cells[0] != cells[1]).any(2).sum()); assert nd == (0 if order[0] == order[1] else want[(t, v)]), (r, nd)
    key.append(f"row {r + 1}: {t}, {VW[v]}" + mark + f"; px of the cell that differ between A and B: {nd}: " + '; '.join(line))
    dr.text((M, fy + 20 * r), f"Row {r + 1}: {t}, {VW[v]}.", fill=(170, 170, 170), font=small)
q = ["Vince, the laugh. At the left of each row: the approved picture's laughing mouth at its own px. A and B: in an order drawn by lot. Asked of each row:",
     "(1) Is the mouth nearer the approved picture at the left in A, in B, or in neither? By what, and where?",
     "(2) Does one cell of the row hold anything the other cell does not? What, and where?",
     "(3) Which cell of the row would you choose, A, B, or do you see no difference? If one is the worse, by what, and where?"]
for i, s in enumerate(q): dr.text((M, fy + 20 * len(rows) + 6 + 20 * i), s, fill=(200, 200, 200), font=small)
W.save(out)
key.append("the plain: the pair on the joined top 0743e0b4 as the page draws it (part 5's point colour 10, 2, 2). the lift: for that still alone part 5's points take the colour of part 4's first point (115, 29, 29) in the page's own colour array; not made, not placed, not named. Frame 46, line C6.21, night.first, seed 1987, the seat's own eye (0, 1.20, 0.90), 70 degrees. Heads: rough cf2fda54cd2315dc, film 29570caa9cfa7558.")
key.append(f"sheet {out}: {os.path.getsize(out)} B, {W.size[0]} x {W.size[1]} px, sha256 {sha(out)}")
open(keyf, 'w').write('\n'.join(key) + '\n'); print(f"the sheet: {out}, {W.size[0]} x {W.size[1]} px, {os.path.getsize(out)} B, sha256 {sha(out)}"); print(f"the key: {keyf}, {len(key)} lines; not printed")
