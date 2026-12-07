#!/usr/bin/env python3
"""v6sheet.py <out png> <key json> <kind dir a> <kind dir b> <kind dir c>: B2434 (6), b29's reading drawn again. A copy of F2 at the left (its resting mouth in
the rest rows, its laughing mouth in the laugh rows) and the three kinds in an order drawn by lot (os.urandom), named 1, 2, 3 on the sheet; rows rough rest,
rough laugh, film rest, film laugh; every cell is the same crop of b29's view (1280 x 720, 13.3 degrees upright) with its px shown at 2 times their size. The key (which kind stands where,
with each kind's tree, head blobs and lights.ts) goes to the key file alone."""
import sys, os, json, hashlib, subprocess
from PIL import Image, ImageDraw
out, keyf, kinds = sys.argv[1], sys.argv[2], sys.argv[3:6]
CROP = (420, 400, 800, 620); S = 2; W, H = (CROP[2] - CROP[0]) * S, (CROP[3] - CROP[1]) * S
order = sorted(range(3), key=lambda i: os.urandom(8))
F2 = Image.open('/tmp/apcopy/F2.png').convert('RGB')
f2 = {'rest': (470, 520, 760, 688), 'laugh': (1650, 480, 1940, 648)}       # the copy's resting mouth (top left face) and laughing mouth (top right face), the cell's shape
rows = [('rough', 'rest'), ('rough', 'laugh'), ('film', 'rest'), ('film', 'laugh')]
sheet = Image.new('RGB', (4 * W + 50, len(rows) * (H + 34) + 60), (24, 24, 24)); d = ImageDraw.Draw(sheet)
for r, (t, f) in enumerate(rows):
    y = r * (H + 34) + 30
    sheet.paste(F2.crop(f2[f]).resize((W, H), Image.LANCZOS), (0, y)); d.text((4, y - 16), f"copy of F2, its {'resting' if f == 'rest' else 'laughing'} mouth", fill=(255, 255, 255))
    for c, i in enumerate(order):
        im = Image.open(f'{kinds[i]}/vince_{t}_cam_{f}.png').convert('RGB').crop(CROP).resize((W, H), Image.LANCZOS)
        sheet.paste(im, ((c + 1) * (W + 10), y)); d.text(((c + 1) * (W + 10) + 4, y - 16), f"kind {c + 1}: {t}, {f}{' (the peak)' if f == 'laugh' else ''}, b29's view, 13.3 degrees upright, crop x {CROP[0]} to {CROP[2]}, y {CROP[1]} to {CROP[3]} px at 2 times", fill=(255, 255, 255))
d.text((4, sheet.height - 30), "Vince; the light's tree 2ed3193b5 (agent/b2388-vince-mouth-box). Heads: one kind is that tree's own pair (public/assets/men/vince-head.rough.glb blob 68d887f7, vince-head.film.glb blob 224ba001);", fill=(255, 255, 255))
d.text((4, sheet.height - 16), "two kinds are the first mouth's piece on the head pair of commit 85191cf93 (rough f12b7c71, film 94558afb), as landed at 783359e88 (public/assets/men/vince-head.rough.glb blob c0635363, vince-head.film.glb blob 5012cb3e). Which is which is in the key alone.", fill=(255, 255, 255))
sheet.save(out)
key = {'sheet': out, 'sha256': hashlib.sha256(open(out, 'rb').read()).hexdigest(), 'columns': {f'kind {c + 1}': {'stills': kinds[i], 'drawn': [open(f'{kinds[i]}/log.{t}.txt').read().strip() for t in ('rough', 'film')]} for c, i in enumerate(order)}}
json.dump(key, open(keyf, 'w'), indent=1); print(sheet.size, key['sha256'][:16])
