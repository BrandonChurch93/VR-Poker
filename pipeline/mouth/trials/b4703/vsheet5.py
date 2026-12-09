#!/usr/bin/env python3
"""vsheet5.py <out.png> <key.txt> <kind>=<4 stills> <kind>=<4 stills>: the lead's B4703 (3) / B4717 (2), ONE blind sheet for two free readers: Vince's
mouth at the game's laugh, two kinds by lot beside a copy of F2's laughing mouth, both tiers, close and from the seat, and one null row.
The 4 stills of a kind, comma separated, in this order: film close, film seat, rough close, rough seat (vparts.sh: proofP.mjs --faces laugh --line C6.21,
preset hand.before-draw; "close" = the seat's eye at 13.3 degrees upright, "seat" = the seat's eye at 26.3 degrees upright; all 1,080 px stills).
Rows: the four views in that order, and a fifth row laid in among them at a place drawn by lot: it shows one of the four views again (by lot) with ONE
kind (by lot) in both cells. Columns: R, a copy of F2's laughing mouth (/tmp/apcopy/F2.png, a copy made in /tmp, never the approved file; crop
1650,480,1940,648, the same px in every row, shown at 270/168 of its size), then A and B by lot, a new lot in every row. If the lot lays one kind in
the same cell in all four rows that hold both kinds, the whole lot is drawn again (B4714 (5)). Every cell of A and B is the still's own px, not scaled:
close 600 x 270 px (crop 170,485); the seat's 300 x 135 px (crop 355,512) in its cell's middle (vsheet8.py's crops).
On the sheet stand only R, A, B, the row numbers and a foot that names the rows and no kind (B2676, B4075 (4)); the key (which kind stands where in
each row, which row is the null row, each still's path and sha256) goes to <key.txt> alone, is never committed and goes to the lead alone (B3711).
Beside the sheet: <out less .png>_copy_cuts.png, the copy's cut at its own px (290 x 168)."""
import sys, os, random, hashlib
from PIL import Image, ImageDraw, ImageFont
out, keyf = sys.argv[1:3]; kinds = [(k, v.split(',')) for k, v in (a.split('=', 1) for a in sys.argv[3:])]; LET = 'AB'
assert len(kinds) == 2
for k, v in kinds:
    assert len(v) == 4, k
    for p in v:
        if '/references/approved/' in os.path.realpath(p) + '/': sys.exit('STOPPED: a file under references/approved is named')
VIEWS = [('film', 'close', (170, 485, 770, 755)), ('film', 'from the seat', (355, 512, 655, 647)), ('rough', 'close', (170, 485, 770, 755)), ('rough', 'from the seat', (355, 512, 655, 647))]
rng = random.Random(int.from_bytes(os.urandom(8), 'big')); draws = 0
while True:
    draws += 1; rows = [(j, None) for j in range(4)]; rows.insert(rng.randrange(5), (rng.randrange(4), rng.randrange(2)))   # (view, None) or (view, the kind shown twice)
    lots = [rng.sample([0, 1], 2) if nk is None else [nk, nk] for j, nk in rows]
    if len({tuple(l) for (j, nk), l in zip(rows, lots) if nk is None}) > 1: break
CW, CH, M, G = 600, 270, 44, 12
W = Image.new('RGB', (M + 3 * (CW + G) + M - G, M + len(rows) * (CH + G) + M - G + 70), (24, 24, 28)); dr = ImageDraw.Draw(W)
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 20); small = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
except Exception: font = small = ImageFont.load_default()
cut = Image.open('/tmp/apcopy/F2.png').convert('RGB').crop((1650, 480, 1940, 648)); rw = int(round(290 * CH / 168)); ref = cut.resize((rw, CH), Image.LANCZOS)
key = [f"lots drawn {draws} time(s) (B4714 (5): drawn again while one kind stood in the same cell in all four rows that hold both kinds)"]
for i, c in enumerate('R' + LET): dr.text((M + i * (CW + G) + CW // 2 - 6, 12), c, fill=(230, 230, 230), font=font)
for r, ((j, nk), lot) in enumerate(zip(rows, lots)):
    t, v, box = VIEWS[j]; y = M + r * (CH + G); dr.text((12, y + CH // 2 - 10), str(r + 1), fill=(230, 230, 230), font=font); W.paste(ref, (M + (CW - rw) // 2, y)); line = []
    for i, ki in enumerate(lot):
        k, st = kinds[ki]; p = st[j]; im = Image.open(p).convert('RGB').crop(box)
        W.paste(im, (M + (i + 1) * (CW + G) + (CW - im.size[0]) // 2, y + (CH - im.size[1]) // 2)); line.append(f"{LET[i]} = {k} ({p}, sha256 {hashlib.sha256(open(p, 'rb').read()).hexdigest()[:16]})")
    key.append(f"row {r + 1}: {t}, {v}, crop {box}{' NULL ROW (one kind in both cells)' if nk is not None else ''}: " + '; '.join(line))
def rl(pred): return ', '.join(str(r + 1) for r, (j, nk) in enumerate(rows) if pred(j))
f = W.size[1] - 66
dr.text((M, f), f"Vince. Every row: the game's laugh at its peak. Rows {rl(lambda j: j < 2)}: film. Rows {rl(lambda j: j >= 2)}: rough.", fill=(170, 170, 170), font=small)
dr.text((M, f + 20), f"Rows {rl(lambda j: j % 2 == 0)}: close (13.3 degrees upright). Rows {rl(lambda j: j % 2 == 1)}: from the seat (26.3 degrees upright). Every cell of A and B is the still's own px, not scaled.", fill=(170, 170, 170), font=small)
dr.text((M, f + 40), "R: a copy of F2's laughing mouth, the same in every row. A and B: in an order drawn by lot anew in every row.", fill=(170, 170, 170), font=small)
W.save(out); open(keyf, 'w').write('\n'.join(key) + '\n'); cc = out[:-4] + '_copy_cuts.png'; cut.save(cc)
print(out, W.size, os.path.getsize(out), hashlib.sha256(open(out, 'rb').read()).hexdigest(), cc, cut.size, os.path.getsize(cc), hashlib.sha256(open(cc, 'rb').read()).hexdigest())
