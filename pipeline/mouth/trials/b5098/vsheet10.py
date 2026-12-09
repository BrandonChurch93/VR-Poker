#!/usr/bin/env python3
"""vsheet10.py <out.png> <key.txt> <kind>=<stills dir> <kind>=<stills dir>: the lead's B5098 (1), ONE sheet by lot for two blind readers, Vince, the laugh's
peak, the two rows' light. Rows that hold both kinds (four): film close (13.3 degrees upright), film from the seat (26.3 degrees upright), rough close
(13.3), rough from the seat (26.3); every cell is the still's own px, not scaled (close 600 x 270; from the seat 300 x 135 in its cell's middle). One row
is shown twice: one of the four views, drawn by lot, stands a second time with ONE kind in both cells (which kind by lot); its place among the five rows is
drawn by lot. Columns: R, a copy of F2's laughing mouth (/tmp/apcopy/F2.png, a copy made in /tmp, never the approved file; crop 1650,480,1940,648, the same
px in every row, drawn 270 px high), then A and B. The lot (os.urandom): of the four rows that hold both kinds, each kind stands at A in two and at B in
two; which two is drawn. On the sheet stand only R, A, B, the row numbers and a foot that names the rows' views and no kind (B2676). The key (which kind
stands where, each still's path and sha256, the tally counted from the rows as composed) goes to <key.txt> alone and is never committed. Beside the sheet:
<out less .png>_copy_cuts.png, the copy's cut at its own px (290 x 168).
The crops follow each tier's own still, by the middle of the lower row's paint in the SECOND kind's parts' still of that tier and view: close, the crop's
middle stands 18 px left of and 62 px over it (film: (170, 485, 770, 755), as the sheets before); from the seat, 8 px left of and 31 px over it (film:
(355, 512, 655, 647), as sheet 9)."""
import sys, os, random, hashlib
import numpy as np
from PIL import Image, ImageDraw, ImageFont
out, keyf = sys.argv[1:3]; kinds = [a.split('=', 1) for a in sys.argv[3:5]]; LET = 'AB'
def lowmid(tier, view):
    M = np.array(Image.open(os.path.join(kinds[1][1], f'vince_{tier}_{view}_laugh.parts.png')).convert('RGB')).astype(int); m = np.abs(M - np.array((156, 221, 86))).max(2) < 14
    m[:500] = False; m[760:] = False; ys, xs = np.nonzero(m); return (int(xs.min()) + int(xs.max())) // 2, (int(ys.min()) + int(ys.max())) // 2
VIEWS = {}
for tier in ('film', 'rough'):
    cx, cy = lowmid(tier, 'seat6'); bx, by = cx - 18, cy - 62
    VIEWS[tier + '6'] = (f"{tier}, the laugh's peak, close (13.3 degrees upright)", f'vince_{tier}_seat6_laugh.png', (bx - 300, by - 135, bx + 300, by + 135))
    cx, cy = lowmid(tier, 'seat'); bx, by = cx - 8, cy - 31
    VIEWS[tier + '3'] = (f"{tier}, the laugh's peak from the seat (26.3 degrees upright)", f'vince_{tier}_seat_laugh.png', (bx - 150, by - 68, bx + 150, by + 67))
rng = random.Random(int.from_bytes(os.urandom(8), 'big'))
both = ['film6', 'film3', 'rough6', 'rough3']; firstA = set(rng.sample(both, 2))          # the rows where kinds[0] stands at A
rows = [(v, [kinds[0], kinds[1]] if v in firstA else [kinds[1], kinds[0]]) for v in both]; rng.shuffle(rows)
nk = kinds[rng.randrange(2)]; rows.insert(rng.randrange(5), (both[rng.randrange(4)], [nk, nk]))
CW, CH, M, G = 600, 270, 44, 12
W = Image.new('RGB', (M + 3 * (CW + G) + M - G, M + len(rows) * (CH + G) + M - G + 20 * len(rows) + 30), (24, 24, 28)); dr = ImageDraw.Draw(W)
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 20); small = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
except Exception: font = small = ImageFont.load_default()
cut = Image.open('/tmp/apcopy/F2.png').convert('RGB').crop((1650, 480, 1940, 648)); rw = int(round(290 * CH / 168)); ref = cut.resize((rw, CH), Image.LANCZOS)
for i, c in enumerate('R' + LET): dr.text((M + i * (CW + G) + CW // 2 - 6, 12), c, fill=(230, 230, 230), font=font)
key = []; tally = {k: {'A': 0, 'B': 0} for k, _ in kinds}
for r, (v, order) in enumerate(rows):
    n, fn, box = VIEWS[v]; y = M + r * (CH + G); dr.text((12, y + CH // 2 - 10), str(r + 1), fill=(230, 230, 230), font=font); W.paste(ref, (M + (CW - rw) // 2, y)); line = []
    for i, (k, st) in enumerate(order):
        p = os.path.join(st, fn); im = Image.open(p).convert('RGB').crop(box)
        W.paste(im, (M + (i + 1) * (CW + G) + (CW - im.size[0]) // 2, y + (CH - im.size[1]) // 2)); line.append(f"{LET[i]} = {k} ({p}, sha256 {hashlib.sha256(open(p, 'rb').read()).hexdigest()[:16]})")
        if order[0][0] != order[1][0]: tally[k][LET[i]] += 1
    key.append(f"row {r + 1}: {n}, crop {box}, drawn at 1x" + (" THE ROW SHOWN TWICE (one kind in both cells)" if order[0][0] == order[1][0] else "") + ": " + '; '.join(line))
    dr.text((M, W.size[1] - 20 * len(rows) - 26 + 20 * r), f"Row {r + 1}: {n}.", fill=(170, 170, 170), font=small)
dr.text((M, W.size[1] - 24), "Vince. R: a copy of F2's laughing mouth, the same in every row. A and B: in an order drawn by lot. A and B are the still's own px, not scaled.", fill=(170, 170, 170), font=small)
W.save(out); cc = out[:-4] + '_copy_cuts.png'; cut.save(cc)
key.append("tally, counted from the rows as composed (the four rows that hold both kinds): " + '; '.join(f"{k} at A in {t['A']}, at B in {t['B']}" for k, t in tally.items()))
key.append(f"sheet {out}: {os.path.getsize(out)} B, {W.size[0]} x {W.size[1]} px, sha256 {hashlib.sha256(open(out, 'rb').read()).hexdigest()}")
key.append(f"the copy's cut {cc}: {os.path.getsize(cc)} B, {cut.size[0]} x {cut.size[1]} px, sha256 {hashlib.sha256(open(cc, 'rb').read()).hexdigest()}")
open(keyf, 'w').write('\n'.join(key) + '\n'); print(out, W.size, os.path.getsize(out), cc, os.path.getsize(cc))
