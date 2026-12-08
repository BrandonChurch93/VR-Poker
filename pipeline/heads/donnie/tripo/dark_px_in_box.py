#!/usr/bin/env python3
"""dark_px_in_box.py: near-black px of a box in two stills of one camera, and how many px of the box differ between the two (numpy, PIL).

    python3 dark_px_in_box.py --a A.png --b B.png --box x0,y0,x1,y1 [--dark 60] [--differ 12] [--report r.json]

A px is near-black when R + G + B is under --dark (of 765). Two px differ when any channel differs by more than --differ. Per still it
also says the near-black px that have skin-coloured px (R over 120 and R over 1.4 times G) both above and below them within 6 px in their
column: a black slit between two skins. It judges nothing.
"""
import argparse, hashlib, json, os
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--a', required=True); ap.add_argument('--b', required=True); ap.add_argument('--box', required=True); ap.add_argument('--dark', type=int, default=60); ap.add_argument('--differ', type=int, default=12); ap.add_argument('--report'); a = ap.parse_args()
x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
def read(p):
    im = np.asarray(Image.open(p).convert('RGB')).astype(int)[y0:y1, x0:x1]; dark = im.sum(2) < a.dark; skin = (im[..., 0] > 120) & (im[..., 0] > 1.4 * im[..., 1]); slit = np.zeros_like(dark)
    for y, x in zip(*np.where(dark)):
        if skin[max(0, y - 6):y, x].any() and skin[y + 1:y + 7, x].any(): slit[y, x] = True
    rec = json.load(open(p + '.record.json')) if os.path.exists(p + '.record.json') else {}
    return im, dict(still=os.path.basename(p), sha256=sha(p), headSha256=(rec.get('head') or {}).get('sha256'), tier=rec.get('tier'), camera=rec.get('camera'), face=rec.get('face'), nearBlackPx=int(dark.sum()), nearBlackPxWithSkinAboveAndBelowWithin6Px=int(slit.sum()))
A, ra = read(a.a); B, rb = read(a.b); rep = dict(tool='pipeline/heads/donnie/tripo/dark_px_in_box.py', box=[x0, y0, x1, y1], darkUnder=a.dark, a=ra, b=rb, pxOfTheBoxThatDiffer=int((np.abs(A - B).max(2) > a.differ).sum()), pxOfTheBox=int((x1 - x0) * (y1 - y0)))
print(json.dumps(rep, indent=1))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
