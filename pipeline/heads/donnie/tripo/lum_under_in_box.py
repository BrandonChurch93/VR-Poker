#!/usr/bin/env python3
"""lum_under_in_box.py: how many px of a box of one still of ring_still.mjs are drawn under a Lum (a READER).

    python3 lum_under_in_box.py --still S.png --box x0,y0,x1,y1 [--lum 120] [--lum-least 0] [--out R.json]

x1 and y1 are counted (the box is inclusive, as a reader of a sheet names it). Lum = 0.299 r + 0.587 g + 0.114 b on the png's own
values. With --lum-least only px of at least that Lum are counted (a band of half tones, as an edge's blended px). It says the count, the least Lum, the dark px's own box, and what the still's record says of the head file, the tier, the
drawer and the camera. It changes nothing and judges nothing."""
import argparse, json, os, sys
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--still', required=True); ap.add_argument('--box', required=True); ap.add_argument('--lum', type=float, default=120.0); ap.add_argument('--lum-least', type=float, default=0.0); ap.add_argument('--out'); a = ap.parse_args()
x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; im = np.asarray(Image.open(a.still).convert('RGB')).astype(float); s = im[y0:y1 + 1, x0:x1 + 1]
L = 0.299 * s[..., 0] + 0.587 * s[..., 1] + 0.114 * s[..., 2]; d = (L < a.lum) & (L >= a.lum_least); ys, xs = np.where(d); rec = json.load(open(a.still + '.record.json'))
out = dict(tool='pipeline/heads/donnie/tripo/lum_under_in_box.py', still=os.path.basename(a.still), tier=rec['tier'], drawer=rec['drawerAsked'], headSha256=rec['head']['sha256'], checkout=rec['checkout']['commit'], filesThatDifferFromTheCommit=rec['checkout']['filesThatDifferFromTheCommit'],
           camera=rec['camera'], px=rec['px'], state=rec['state'], box=[x0, y0, x1, y1], pxOfTheBox=int(d.size), lumUnder=a.lum, lumOfAtLeast=a.lum_least, pxUnderThatLum=int(d.sum()), leastLum=round(float(L.min()), 1),
           boxOfThosePx=[int(xs.min()) + x0, int(ys.min()) + y0, int(xs.max()) + x0, int(ys.max()) + y0] if d.any() else None, meanColourOfThosePx=[round(float(v), 1) for v in s[d].mean(0)] if d.any() else None)
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
print(json.dumps(out))
