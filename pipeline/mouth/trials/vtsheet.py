#!/usr/bin/env python3
"""vtsheet.py <out png> <key json> <close dir a> <seat dir a> <close dir b> <seat dir b>: B2483 (2), Vince's tongue for the readers: a copy of F2 at the
left (its laughing mouth in the close rows, its laughing head in the seat's rows), then two kinds in an order drawn by lot (os.urandom), named 1 and 2 on the
sheet; rows rough close, rough from the seat, film close, film from the seat. Close: b29's view (the seat's eye, 13.3 degrees upright, 1280 x 720), the crop
x 420 to 800, y 400 to 620, px shown at 2 times their size. From the seat: the same eye and aim at 70 degrees upright (the seat's own field of view), the crop
x 540 to 730, y 310 to 420, px shown at 4 times their size. No kind is named on the sheet; the key (which kind stands where, each kind's head blobs) goes to
the key file alone."""
import sys, os, json, hashlib, subprocess
from PIL import Image, ImageDraw
out, keyf = sys.argv[1], sys.argv[2]; kinds = [(sys.argv[3], sys.argv[4]), (sys.argv[5], sys.argv[6])]
CLOSE, SEAT = (420, 400, 800, 620), (540, 310, 730, 420); W, H = 760, 440
order = sorted(range(2), key=lambda i: os.urandom(8))
F2 = Image.open('/tmp/apcopy/F2.png').convert('RGB'); f2 = {'close': (1650, 480, 1940, 648), 'seat': (1248, 75, 2353, 715)}
rows = [('rough', 'close'), ('rough', 'seat'), ('film', 'close'), ('film', 'seat')]
sheet = Image.new('RGB', (3 * W + 20, len(rows) * (H + 34) + 70), (24, 24, 24)); d = ImageDraw.Draw(sheet)
for r, (t, v) in enumerate(rows):
    y = r * (H + 34) + 30
    sheet.paste(F2.crop(f2[v]).resize((W, H), Image.LANCZOS), (0, y)); d.text((4, y - 16), f"copy of F2, its laughing {'mouth' if v == 'close' else 'head'}", fill=(255, 255, 255))
    for c, i in enumerate(order):
        im = Image.open(f'{kinds[i][0 if v == "close" else 1]}/vince_{t}_cam_laugh.png').convert('RGB').crop(CLOSE if v == 'close' else SEAT).resize((W, H), Image.LANCZOS)
        sheet.paste(im, ((c + 1) * (W + 10), y))
        d.text(((c + 1) * (W + 10) + 4, y - 16), f"kind {c + 1}: {t}, laugh's peak, " + ("close: the seat's eye, 13.3 degrees upright, px at 2 times" if v == 'close' else "from the seat at 70 degrees upright, px at 4 times"), fill=(255, 255, 255))
d.text((4, sheet.height - 36), "Vince, laugh's peak (line C6.21, the voice at its peak), preset hand.before-draw, seed 1987, 1280 x 720, over merge 31 (b09bcdfe5). Head: the pair of 85191cf93 (agent/head-vince,", fill=(255, 255, 255))
d.text((4, sheet.height - 20), "pipeline/heads/vince/tripo/built/vince-head.rough.glb blob f12b7c71, vince-head.film.glb blob 94558afb) with the first mouth's piece fitted in both kinds. Which kind is which is in the key alone.", fill=(255, 255, 255))
sheet.save(out)
blob = lambda p: subprocess.run(['git', '-C', '/home/user/workspace/VR-Poker', 'hash-object', p], capture_output=True, text=True).stdout[:8]
key = {'sheet': out, 'sha256': hashlib.sha256(open(out, 'rb').read()).hexdigest(), 'columns': {f'kind {c + 1}': {'close': kinds[i][0], 'seat': kinds[i][1]} for c, i in enumerate(order)}}
json.dump(key, open(keyf, 'w'), indent=1); print(sheet.size, key['sha256'][:16], os.path.getsize(out))
