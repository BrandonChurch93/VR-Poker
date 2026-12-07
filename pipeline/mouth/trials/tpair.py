#!/usr/bin/env python3
"""tpair.py <out.jpg> <key.json> <standing lot> <trial lot> <head's commit>: B2237 (1), a sheet by lot for the blind readers: the standing tongue against the
trial, eight pairs (film and rough; front 13.3 and seat 26.3 degrees upright; the laugh and the widest speech). The lot (which of the two stands left, as A)
is drawn for each pair by itself from the machine's own noise; the key file holds the lots and every still's path; the sheet names the head's commit and no lot."""
import sys, os, json, random, hashlib
from PIL import Image, ImageDraw, ImageFont
out, keyf, std, tri, commit = sys.argv[1:6]
R = '/tmp/mouth-proof/sal33/tongue'; rng = random.Random(int.from_bytes(os.urandom(8), 'big'))
rows = [(t, v, f) for t in ('film', 'rough') for f in ('laugh', 'speechWidest') for v in ('front', 'seat')]
lab = {'front': 'front, 13.3 deg upright', 'seat': 'seat, 26.3 deg upright', 'laugh': 'laugh', 'speechWidest': 'widest speech'}
CW, CH, TH = 840, 276, 34; F = ImageFont.load_default(size=22)
S = Image.new('RGB', (CW * 2, (CH + TH) * len(rows) + 40), 'white'); d = ImageDraw.Draw(S); key = {'standing': std, 'trial': tri, 'headCommit': commit, 'pairs': []}
for r, (t, v, f) in enumerate(rows):
    y = r * (CH + TH); box = {'front': (300, 532, 1140, 808), 'seat': (400, 520, 820, 658)}[v]
    if f == 'speechWidest': box = (box[0], box[1] + (20 if v == 'front' else 28), box[2], box[3] + (20 if v == 'front' else 28))   # the open jaw stands lower in the picture
    pair = [std, tri]; rng.shuffle(pair); ent = {'pair': r + 1, 'row': f'{t}, {lab[v]}, {lab[f]}', 'box': box}
    for i, l in enumerate(pair):
        p = f'{R}/{l}/sal_{t}_{v}_{f}plain.png'
        S.paste(Image.open(p).convert('RGB').crop(box).resize((CW, CH), Image.LANCZOS), (CW * i, y + TH))
        d.text((CW * i + 8, y + 5), f'pair {r + 1} {"AB"[i]}: {t}, {lab[v]}, {lab[f]}', fill='black', font=F)
        ent['AB'[i]] = {'lot': l, 'still': p, 'sha256': hashlib.sha256(open(p, 'rb').read()).hexdigest()[:16]}
    key['pairs'].append(ent)
d.text((8, (CH + TH) * len(rows) + 6), f"Sal's head in every cell: the pair of commit {commit}, over merge 31 (b09bcdfe5). Stills of the game's own page.", fill='black', font=F)
S.save(out, quality=90); json.dump(key, open(keyf, 'w'), indent=1); print(out, S.size, os.path.getsize(out))
