#!/usr/bin/env python3
"""vsheet8.py <out.png> <key.txt> <kind>=<8 stills> <kind>=<8 stills>: the lead's B4536, one sheet by lot for two free readers: Vince's mouth on two kinds.
The 8 stills of a kind, comma separated, in this order: film laugh close, film laugh seat, rough laugh close, rough laugh seat, film line close, film line seat,
rough line close, rough line seat. "laugh" = the game's laugh at its peak (vparts.sh: proofP.mjs --faces laugh --line C6.21, preset hand.before-draw); "line" =
the pose of the lower row's greatest travel in his baked lines (vtake.sh: the game's own take of C6.10 at frame 14, lowtravel.py's find); "close" = the seat's eye
at 13.3 degrees upright, "seat" = the seat's eye at 26.3 degrees upright; all 1,080 px stills.
Rows 1 to 8 in that order. Columns: R, a copy of F2's laughing mouth (/tmp/apcopy/F2.png, a copy made in /tmp, never the approved file; crop 1650,480,1940,648,
the same px in every row, shown at 270/168 of its size), then the two kinds as A and B by lot, a new lot in every row. Every cell of A and B is the still's own px,
not scaled: close 600 x 270 px; the seat's 300 x 135 px in its cell's middle. The laugh's crops are vrowsheet.py's (env VCROP6 170,485 / VCROP3 355,512); a line
row's crop is centred on the middle of the box of the mouth's parts in the FIRST kind's parts picture (<still>.parts.png) and is the same px for both kinds.
On the sheet stand only R, A, B, the row numbers and a foot that names the rows and no kind (B2676, B4075 (4)); the key (which kind stands where in each row,
each still's path and sha256) goes to <key.txt> alone, is never committed and goes to the lead alone (B3711). Beside the sheet: <out less .png>_copy_cuts.png,
the copy's cut at its own px (290 x 168), by the lead's word to the clerk (B4536)."""
import sys, os, random, hashlib, numpy as np
from PIL import Image, ImageDraw, ImageFont
out, keyf = sys.argv[1:3]; kinds = [(k, v.split(',')) for k, v in (a.split('=', 1) for a in sys.argv[3:])]; LET = 'AB'
for k, v in kinds:
    assert len(v) == 8, k
    for p in v:
        if '/references/approved/' in os.path.realpath(p) + '/': sys.exit('STOPPED: a file under references/approved is named')
c6 = tuple(int(v) for v in os.environ.get('VCROP6', '170,485').split(',')); c3 = tuple(int(v) for v in os.environ.get('VCROP3', '355,512').split(','))
MOUTHC = [(255, 15, 19), (156, 221, 86), (242, 219, 102), (255, 39, 221), (239, 219, 219)]
def centred(p, w, h):
    lit = np.asarray(Image.open(p).convert('RGB')).astype(int); pa = np.asarray(Image.open(p[:-4] + '.parts.png').convert('RGB')).astype(int)
    m = np.zeros(pa.shape[:2], bool)
    for c in MOUTHC: m |= np.abs(pa - np.array(c)).max(-1) <= 8
    m &= np.abs(lit - pa).max(-1) > 12; ys, xs = np.nonzero(m); cx, cy = (xs.min() + xs.max()) // 2, (ys.min() + ys.max()) // 2
    x0 = int(min(max(cx - w // 2, 0), lit.shape[1] - w)); y0 = int(min(max(cy - h // 2, 0), lit.shape[0] - h)); return (x0, y0, x0 + w, y0 + h)
CW, CH, M, G = 600, 270, 44, 12
ROWS = []
for j in range(8):
    tier = 'film' if j in (0, 1, 4, 5) else 'rough'; close = j % 2 == 0; laugh = j < 4; w, h = (600, 270) if close else (300, 135)
    box = ((c6 if close else c3)[0], (c6 if close else c3)[1], (c6 if close else c3)[0] + w, (c6 if close else c3)[1] + h) if laugh else centred(kinds[0][1][j], w, h)
    ROWS.append((tier, ("the game's laugh at its peak" if laugh else "a spoken frame, the jaw at its widest in his lines") + (", close" if close else ", from the seat"), j, box))
W = Image.new('RGB', (M + 3 * (CW + G) + M - G, M + len(ROWS) * (CH + G) + M - G + 70), (24, 24, 28)); dr = ImageDraw.Draw(W)
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 20); small = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
except Exception: font = small = ImageFont.load_default()
cut = Image.open('/tmp/apcopy/F2.png').convert('RGB').crop((1650, 480, 1940, 648)); rw = int(round(290 * CH / 168)); ref = cut.resize((rw, CH), Image.LANCZOS)
rng = random.Random(int.from_bytes(os.urandom(8), 'big')); key = []
for i, c in enumerate('R' + LET): dr.text((M + i * (CW + G) + CW // 2 - 6, 12), c, fill=(230, 230, 230), font=font)
for r, (t, n, j, box) in enumerate(ROWS):
    y = M + r * (CH + G); dr.text((12, y + CH // 2 - 10), str(r + 1), fill=(230, 230, 230), font=font); W.paste(ref, (M + (CW - rw) // 2, y))
    order = kinds[:]; rng.shuffle(order); line = []
    for i, (k, st) in enumerate(order):
        p = st[j]; im = Image.open(p).convert('RGB').crop(box)
        W.paste(im, (M + (i + 1) * (CW + G) + (CW - im.size[0]) // 2, y + (CH - im.size[1]) // 2)); line.append(f"{LET[i]} = {k} ({p}, sha256 {hashlib.sha256(open(p, 'rb').read()).hexdigest()[:16]})")
    key.append(f"row {r + 1}: {t}, {n}, crop {box}: " + '; '.join(line))
f = W.size[1] - 66
dr.text((M, f), "Vince. Rows 1 to 4: the game's laugh at its peak. Rows 5 to 8: a spoken frame, the jaw at its widest in his lines. Rows 1, 2, 5, 6 film; rows 3, 4, 7, 8 rough.", fill=(170, 170, 170), font=small)
dr.text((M, f + 20), "Odd rows: close (13.3 degrees upright). Even rows: the same from the seat (26.3 degrees upright). Every cell of A and B is the still's own px, not scaled.", fill=(170, 170, 170), font=small)
dr.text((M, f + 40), "R: a copy of F2's laughing mouth, the same in every row. A and B: two kinds, in an order drawn by lot anew in every row.", fill=(170, 170, 170), font=small)
W.save(out); open(keyf, 'w').write('\n'.join(key) + '\n'); cc = out[:-4] + '_copy_cuts.png'; cut.save(cc); print(out, W.size, os.path.getsize(out), cc, cut.size, os.path.getsize(cc))
