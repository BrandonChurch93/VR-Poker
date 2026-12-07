#!/usr/bin/env python3
"""vrep.py <out png> <kind> [<kind> ...]: a picture for a report to the lead (not a sheet for readers: the kinds are named): a copy of F2's laughing mouth at
the left, then each kind named; rows rough room, rough bench, film room, film bench at the laugh's peak, crops as vlsheet.py. A kind with no still of a tier
shows an empty cell saying so."""
import sys, os
from PIL import Image, ImageDraw, ImageFont
out, kinds = sys.argv[1], sys.argv[2:]
ROOM, BENCH = (420, 400, 800, 620), (318, 478, 743, 724); W, H = 570, 330; F = ImageFont.load_default(size=14)
F2 = Image.open('/tmp/apcopy/F2.png').convert('RGB').crop((1650, 480, 1940, 648)).resize((W, H), Image.LANCZOS)
rows = [('rough', 'room'), ('rough', 'bench'), ('film', 'room'), ('film', 'bench')]
sheet = Image.new('RGB', ((len(kinds) + 1) * (W + 8), len(rows) * (H + 30) + 8), (24, 24, 24)); d = ImageDraw.Draw(sheet)
still = lambda k, t, v: f'/tmp/mouth-proof/vb29/{k}/vince_{t}_cam_laugh.png' if v == 'room' else f'/tmp/mouth-proof/vbench/{k}/vince_{t}_faceFront_laughplain.png'
for r, (t, v) in enumerate(rows):
    y = r * (H + 30) + 26
    sheet.paste(F2, (0, y)); d.text((4, y - 19), "a copy of F2's laughing mouth", fill=(255, 255, 255), font=F)
    for c, k in enumerate(kinds):
        x = (c + 1) * (W + 8); p = still(k, t, v)
        if os.path.exists(p): sheet.paste(Image.open(p).convert('RGB').crop(ROOM if v == 'room' else BENCH).resize((W, H), Image.LANCZOS), (x, y))
        else: d.text((x + 20, y + 150), f'{k}: no {t} run (this tier is unchanged from the kind before)', fill=(200, 200, 200), font=F)
        d.text((x + 4, y - 19), f"{k}: {t}, " + ("the game's room, seat's eye, 13.3 deg upright, x2" if v == 'room' else "the bench's front view, 13.3 deg upright, x1.8") + '; head 85191cf93', fill=(255, 255, 255), font=F)
sheet.save(out); print(out, sheet.size, os.path.getsize(out))
