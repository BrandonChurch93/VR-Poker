#!/usr/bin/env python3
"""lowsheet.py <out png> <key json> <stills' root> <lot> <lot> [<lot> ...]: B2434 (4), Sal's lower teeth's row: a png by lot. At the left a copy of F1's
laughing mouth (from a copy of the approved sheet in /tmp, never the approved file), then the lots in an order drawn by os.urandom, named A, B, ...;
rows: rough and film at the laugh's peak from the seat (26.3 degrees upright) and the front (13.3 degrees upright), on the bench (ttrial.sh's plain
stills). Under the sheet: the commit of the head's pair and its blobs. The key (which lot stands where, each still's path) goes to the key file alone."""
import sys, os, json, hashlib, random
from PIL import Image, ImageDraw, ImageFont
out, keyf, R, lots = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:]
foot = os.environ.get('FOOT', '')
random.Random(int.from_bytes(os.urandom(8), 'big')).shuffle(lots)
rows = [('rough', 'seat', 'rough, seat 26.3 deg upright, laugh'), ('rough', 'front', 'rough, front 13.3 deg upright, laugh'),
        ('film', 'seat', 'film, seat 26.3 deg upright, laugh'), ('film', 'front', 'film, front 13.3 deg upright, laugh')]
CW, CH, TH = 840, 276, 54; F = ImageFont.load_default(size=20); f = ImageFont.load_default(size=15)
S = Image.new('RGB', (CW * (len(lots) + 1), (CH + TH) * len(rows) + 64), 'white'); d = ImageDraw.Draw(S); key = {'lots': {chr(65 + i): l for i, l in enumerate(lots)}, 'stills': []}
f1 = Image.open('/tmp/apcopy/F1.png').convert('RGB').crop((1630, 470, 1900, 600))
for r, (t, v, lab) in enumerate(rows):
    y = r * (CH + TH); d.text((6, y + 4), lab, fill='black', font=F)
    box = {'front': (300, 532, 1140, 808), 'seat': (400, 520, 820, 658)}[v]
    c = f1.resize((int(CH * 270 / 130), CH), Image.LANCZOS); S.paste(c, ((CW - c.width) // 2, y + TH)); d.text((6, y + 28), "a copy of F1's laughing mouth (the same cell in every row)", fill='black', font=F)
    for i, l in enumerate(lots):
        p = f'{R}/{l}/sal_{t}_{v}_laughplain.png'
        im = Image.open(p).convert('RGB').crop(box).resize((CW, CH), Image.LANCZOS); S.paste(im, (CW * (i + 1), y + TH))
        d.text((CW * (i + 1) + 6, y + 28), f"{chr(65 + i)}   (crop x {box[0]} to {box[2]}, y {box[1]} to {box[3]} at {CW / (box[2] - box[0]):.1f} times)", fill='black', font=F); key['stills'].append({'lot': chr(65 + i), 'row': lab, 'still': p, 'box': box})
for i, line in enumerate(foot.split('|')): d.text((6, S.height - 60 + i * 19), line, fill='black', font=f)
S.save(out); key['sheet'] = out; key['sha256'] = hashlib.sha256(open(out, 'rb').read()).hexdigest(); json.dump(key, open(keyf, 'w'), indent=1); print(out, S.size, os.path.getsize(out), key['sha256'])
