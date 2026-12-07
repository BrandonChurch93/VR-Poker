#!/usr/bin/env python3
"""j34sheet.py <out.jpg> <key.json> <lot 1>,<lot 2>[,<lot 3>] <head's commit> [stills' root]: B2364 (3), B2393 (2), a sheet by lot for the blind readers at full
size (1 px of the still is 1 px of the sheet): two or three lots of Sal's mouth, eight pairs (film and rough; the laugh and the widest speech; front 13.3 and seat 26.3 degrees upright),
and at the left a copy of F1's laughing face (from a copy of the approved sheet in /tmp, never the approved file) at its own full size. The order of the lots (A, B, C from the left)
is drawn for each pair by itself from the machine's own noise; the key file holds the lots, every still's path and sha256; the sheet names the head's
commit and no lot."""
import sys, os, json, random, hashlib
from PIL import Image, ImageDraw, ImageFont
out, keyf, lots, commit = sys.argv[1:5]; lots = lots.split(','); R = sys.argv[5] if len(sys.argv) > 5 else '/tmp/mouth-proof/sal402/tongue'
rng = random.Random(int.from_bytes(os.urandom(8), 'big'))
rows = [(t, v, f) for t in ('film', 'rough') for f in ('laugh', 'speechWidest') for v in ('front', 'seat')]
lab = {'front': 'front, 13.3 deg upright', 'seat': 'seat, 26.3 deg upright', 'laugh': 'laugh', 'speechWidest': 'widest speech'}
BOX = {('front', 'laugh'): (80, 532, 920, 808), ('front', 'speechWidest'): (80, 552, 920, 828), ('seat', 'laugh'): (80, 520, 920, 658), ('seat', 'speechWidest'): (80, 548, 920, 686)}
CW, TH, LW = 840, 34, 548; F = ImageFont.load_default(size=22); Hh = sum(BOX[(v, f)][3] - BOX[(v, f)][1] + TH for t, v, f in rows)
S = Image.new('RGB', (LW + (CW + 4) * len(lots) - 4, Hh + 44), 'white'); d = ImageDraw.Draw(S); key = {'lots': lots, 'headCommit': commit, 'stillsRoot': R, 'pairs': []}
f1 = Image.open('/tmp/apcopy/F1.png').convert('RGB'); face = f1.crop((1540, 100, 2080, 840)); mouth = f1.crop((1630, 470, 1900, 600)).resize((540, 260), Image.LANCZOS)
d.text((6, 5), "a copy of F1's laughing face, full size", fill='black', font=F); S.paste(face, (0, TH))
d.text((6, TH + 740 + 5), 'the same copy, the mouth alone, x2', fill='black', font=F); S.paste(mouth, (0, TH * 2 + 740))
y = 0
for r, (t, v, f) in enumerate(rows):
    box = BOX[(v, f)]; pair = list(lots); rng.shuffle(pair); ent = {'pair': r + 1, 'row': f'{t}, {lab[v]}, {lab[f]}', 'box': box}
    for i, l in enumerate(pair):
        p = f'{R}/{l}/sal_{t}_{v}_{f}plain.png'; x = LW + (CW + 4) * i
        S.paste(Image.open(p).convert('RGB').crop(box), (x, y + TH))
        d.text((x + 8, y + 5), f'pair {r + 1} {"ABC"[i]}: {t}, {lab[v]}, {lab[f]}', fill='black', font=F)
        ent['ABC'[i]] = {'lot': l, 'still': p, 'sha256': hashlib.sha256(open(p, 'rb').read()).hexdigest()[:16]}
    key['pairs'].append(ent); y += box[3] - box[1] + TH
d.text((8, y + 8), f"Sal's head in every game cell: the pair of commit {commit}, over merge 31 (b09bcdfe5). Stills of the game's own page, 1 px for 1 px.", fill='black', font=F)
S.save(out, quality=93); json.dump(key, open(keyf, 'w'), indent=1); print(out, S.size, os.path.getsize(out))
