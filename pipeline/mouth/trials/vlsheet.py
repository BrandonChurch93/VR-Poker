#!/usr/bin/env python3
"""vlsheet.py <out png> <key json> <kind> <kind> [<kind> ...]: B2566 (3), (4), B2586 (4), Vince's lower row and tongue for the readers: a copy of F2's laughing
mouth at the left (the same cell in every row; read from a copy of the approved sheet in /tmp), then the kinds in an order drawn by lot (os.urandom), named 1,
2, ... on the sheet; rows: rough in the game's room, rough on the bench, film in the game's room, film on the bench, all at the laugh's peak (VLROWS may also name aa: the widest spoken shape, viseme_aa 1.0 with jawOpen 0.749, on the bench's front view, B2964). Room: b29's view
(the seat's eye, 13.3 degrees upright, 1280 x 720; /tmp/mouth-proof/vb29/<kind>), the crop x 420 to 800, y 400 to 620, px at 2 times. Seat (VLROWS=room,seat; B2897 (3)): the same eye at 26.3 degrees upright (/tmp/mouth-proof/vb29/<kind>seat), the crop x 530 to 720, y 380 to 490, px at 4 times. Bench: the bench's front
view, 13.3 degrees upright (/tmp/mouth-proof/vbench/<kind>), the crop x 318 to 743, y 478 to 724, px at 1.8 times. No kind is named on the sheet (VLFOOT=0: no words at the foot, B2676; the head's commit then stands in each cell's label); the key
(which kind stands where, each kind's head blobs and stills) goes to the key file alone."""
import sys, os, json, hashlib, subprocess
from PIL import Image, ImageDraw, ImageFont
out, keyf, kinds = sys.argv[1], sys.argv[2], sys.argv[3:]
ROOM, BENCH, SEAT = (420, 400, 800, 620), (318, 478, 743, 724), (530, 380, 720, 490); W, H = 760, 440; F = ImageFont.load_default(size=15)
order = sorted(range(len(kinds)), key=lambda i: os.urandom(8))
F2 = Image.open('/tmp/apcopy/F2.png').convert('RGB').crop((1650, 480, 1940, 648)).resize((W, H), Image.LANCZOS)
GAP = 56 if os.environ.get('VLTREE') else 38  # with a tree named the label takes two lines
rows = [(t, v) for t in ('rough', 'film') for v in os.environ.get('VLROWS', 'room,bench').split(',')]  # VLROWS=room,seat (B2897 (3)): close and from the seat
sheet = Image.new('RGB', ((len(kinds) + 1) * (W + 10), len(rows) * (H + GAP) + (74 if os.environ.get('VLFOOT', '1') != '0' else 14)), (24, 24, 24)); d = ImageDraw.Draw(sheet)
TREE = os.environ.get('VLTREE', '')  # B3183 (7): the label names the tree the still was drawn on. VLTREE set: the stills are vl4.sh's (/tmp/mouth-proof/vl4/<kind>_<fov>/), drawn on the tree named
PLACE = TREE if TREE else "the game's room"
EYE = os.environ.get('VLEYETXT', "the seat's eye")  # B3428 (1): VLEYETXT names another eye (vfront.sh's stills: his face's front)
still = lambda k, t, v: (f'/tmp/mouth-proof/vl4/{k}_13.3/vince_{t}_cam_laugh.png' if TREE else f'/tmp/mouth-proof/vb29/{k}/vince_{t}_cam_laugh.png') if v == 'room' else (f'/tmp/mouth-proof/vl4/{k}_26.3/vince_{t}_cam_laugh.png' if TREE else f'/tmp/mouth-proof/vb29/{k}seat/vince_{t}_cam_laugh.png') if v == 'seat' else f'/tmp/mouth-proof/vbench/{k}/vince_{t}_faceFront13.3_aaWidest.png' if v == 'aa' else f'/tmp/mouth-proof/vbench/{k}/vince_{t}_faceFront_laughplain.png'
for r, (t, v) in enumerate(rows):
    y = r * (H + GAP) + GAP - 4
    sheet.paste(F2, (0, y)); d.text((4, y - 20), "a copy of F2's laughing mouth (the same cell in every row)", fill=(255, 255, 255), font=F)
    for c, i in enumerate(order):
        im = Image.open(still(kinds[i], t, v)).convert('RGB').crop(ROOM if v == 'room' else SEAT if v == 'seat' else BENCH).resize((W, H), Image.LANCZOS); sheet.paste(im, ((c + 1) * (W + 10), y))
        if TREE: d.text(((c + 1) * (W + 10) + 4, y - 38), f"kind {c + 1}: {t}, laugh's peak, drawn on {TREE}", fill=(255, 255, 255), font=F)
        d.text(((c + 1) * (W + 10) + 4, y - 20), ("" if TREE else f"kind {c + 1}: {t}, ") + ("the widest spoken shape, the bench's front view, 13.3 degrees upright, px at 1.8 times" if v == 'aa' else ("" if TREE else "laugh's peak, ") + ((PLACE + ", " if not TREE else "") + EYE + ", 13.3 degrees upright, px at 2 times" if v == 'room' else (PLACE + ", " if not TREE else "") + EYE + ", 26.3 degrees upright, px at 4 times" if v == 'seat' else "the bench's front view, 13.3 degrees upright, px at 1.8 times")) + ('' if os.environ.get('VLFOOT', '1') != '0' else '; head 85191cf93'), fill=(255, 255, 255), font=F)
if os.environ.get('VLFOOT', '1') != '0':
    d.text((4, sheet.height - 58), "Vince, laugh's peak. Room rows: line C6.21, the voice at its peak, preset hand.before-draw, seed 1987, 1280 x 720, over merge 31 (b09bcdfe5). Bench rows: the bench's plain light, the laugh baked in.", fill=(255, 255, 255), font=F)
    d.text((4, sheet.height - 39), "Head in every kind: the pair of commit 85191cf93 (agent/head-vince), pipeline/heads/vince/tripo/built/vince-head.rough.glb blob f12b7c71, vince-head.film.glb blob 94558afb,", fill=(255, 255, 255), font=F)
    d.text((4, sheet.height - 20), "with the first mouth's piece fitted. Which kind is which is in the key alone.", fill=(255, 255, 255), font=F)
sheet.save(out)
blob = lambda p: subprocess.run(['git', '-C', '/home/user/workspace/VR-Poker', 'hash-object', p], capture_output=True, text=True).stdout[:8]
key = {'sheet': out, 'sha256': hashlib.sha256(open(out, 'rb').read()).hexdigest(), 'columns': {f'kind {c + 1}': {'kind': kinds[i], 'headBlobs': {t: blob(f'/tmp/vin85/{kinds[i]}/vince-head.{t}.glb') for t in ('rough', 'film')}, 'stills': {f'{t} {v}': still(kinds[i], t, v) for t, v in rows}} for c, i in enumerate(order)}}
json.dump(key, open(keyf, 'w'), indent=1); print(out, sheet.size, os.path.getsize(out), key['sha256'])
