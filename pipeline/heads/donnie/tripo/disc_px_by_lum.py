#!/usr/bin/env python3
"""disc_px_by_lum.py: a reader (B3147 (3): the pupil's disc and the iris against the copy of F3). No bar of its own.

In a picture, inside each named box (--box "name=x0,y0,x1,y1;...", ends not counted, a box drawn by hand round one eye's disc),
it takes the px of Lum under --under (default 110: the disc, the lids' dark line with it where the box holds it) and says how
many there are, their mean colour, its hue (degrees) and saturation (HSV), their mean Lum and the least Lum of the box, and how
many px of the box stand under Lum 20, under 35, from 35 to 60 and from 60 to --under. Lum = 0.299 r + 0.587 g + 0.114 b.
It writes no picture. What it cannot say: how the eye looks, or which px are the lids' and which the ball's.

    python3 -B disc_px_by_lum.py --picture P.png --box "right=740,250,805,300;left=488,250,560,300" [--under 110] [--out r.json]
"""
import argparse, colorsys, hashlib, json
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--picture', required=True); ap.add_argument('--box', required=True); ap.add_argument('--under', type=float, default=110.0); ap.add_argument('--out'); a = ap.parse_args()
im = np.asarray(Image.open(a.picture).convert('RGB')).astype(float); L = 0.299 * im[..., 0] + 0.587 * im[..., 1] + 0.114 * im[..., 2]
out = dict(tool='pipeline/heads/donnie/tripo/disc_px_by_lum.py', bar=None, picture=dict(file=a.picture.split('/')[-1], sha256=hashlib.sha256(open(a.picture, 'rb').read()).hexdigest(), px=[int(im.shape[1]), int(im.shape[0])]), lumUnder=a.under, boxes={})
for part in a.box.split(';'):
    name, b = part.split('='); x0, y0, x1, y1 = [int(v) for v in b.split(',')]; s = im[y0:y1, x0:x1]; l = L[y0:y1, x0:x1]; m = l < a.under; row = dict(box=[x0, y0, x1, y1], px=int(m.sum()))
    if m.sum():
        c = s[m].mean(0); h, sat, _ = colorsys.rgb_to_hsv(*(c / 255)); row.update(meanColour=[round(float(v), 1) for v in c], hueDeg=round(h * 360, 1), saturation=round(sat, 2), meanLum=round(float(l[m].mean()), 1))
    row.update(leastLumOfTheBox=round(float(l.min()), 1), pxUnderLum20=int((l < 20).sum()), pxUnderLum35=int((l < 35).sum()), pxLum35To60=int(((l >= 35) & (l < 60)).sum()), pxLum60ToUnder=int(((l >= 60) & (l < a.under)).sum()))
    out['boxes'][name] = row; print(name, json.dumps(row))
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
