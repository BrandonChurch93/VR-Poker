#!/usr/bin/env python3
"""pupil_rim_pale_px.py: pale px on the rim of each eye's black disc in a still (reads only; numpy, PIL, scipy).

    python3 pupil_rim_pale_px.py --still S.png --boxes "x0,y0,x1,y1;x0,y0,x1,y1" [--dark 14] [--over 25] [--report r.json]

In each box (one eye, from the picture's left): the black disc is the largest joined patch of px under --dark in luminance (Rec. 709 weights
on the picture's own values). Its rim is the px within 2 px outside it. A rim px is pale when its luminance stands more than --over above
the rim's median. Pale px that touch (8 neighbours) are one patch. Said for each patch: its px, its middle, its angle round the disc's
middle (0 = picture-right, 90 = up), its greatest luminance and the colour of its palest px. A patch of 6 px or more is told apart (a
lamp's highlight or a lid across the disc are such patches); the reader does not say what a patch is.
What it does not say: whose the px are, or how the eye looks.
"""
import argparse, hashlib, json
import numpy as np
from PIL import Image
from scipy import ndimage as nd
ap = argparse.ArgumentParser(); ap.add_argument('--still', required=True); ap.add_argument('--boxes', required=True)
ap.add_argument('--dark', type=float, default=14); ap.add_argument('--over', type=float, default=25); ap.add_argument('--report', default=''); a = ap.parse_args()
im = np.asarray(Image.open(a.still).convert('RGB')).astype(float); lum = 0.2126 * im[..., 0] + 0.7152 * im[..., 1] + 0.0722 * im[..., 2]; eyes = []
for b in a.boxes.split(';'):
    x0, y0, x1, y1 = [int(v) for v in b.split(',')]; sub = lum[y0:y1, x0:x1]; dark = sub < a.dark; lab, n = nd.label(dark)
    if not n: eyes.append(dict(boxPx=[x0, y0, x1, y1], blackDiscPx=0)); continue
    p = lab == (int(np.argmax(nd.sum(dark, lab, range(1, n + 1)))) + 1); rim = nd.binary_dilation(p, iterations=2) & ~p; med = float(np.median(sub[rim]))
    cy, cx = [float(v.mean()) for v in np.nonzero(p)]; pale = rim & (sub > med + a.over); l2, n2 = nd.label(pale, structure=np.ones((3, 3))); patches = []
    for i in range(1, n2 + 1):
        yy, xx = np.nonzero(l2 == i); k = int(np.argmax(sub[yy, xx]))
        patches.append(dict(px=int(len(yy)), middlePx=[round(float(xx.mean()) + x0, 1), round(float(yy.mean()) + y0, 1)], angleRoundTheDiscsMiddleDeg=int(round(float(np.degrees(np.arctan2(-(yy.mean() - cy), xx.mean() - cx))))),
                            greatestLuminance=int(sub[yy, xx].max()), palestPxColour=[int(c) for c in im[yy[k] + y0, xx[k] + x0]]))
    small = [q for q in patches if q['px'] < 6]
    eyes.append(dict(boxPx=[x0, y0, x1, y1], blackDiscPx=int(p.sum()), blackDiscsMiddlePx=[round(cx + x0, 1), round(cy + y0, 1)], rimPx=int(rim.sum()), rimsMedianLuminance=round(med, 1), palePx=int(pale.sum()),
                     patchesUnder6Px=len(small), pxInThem=sum(q['px'] for q in small), patchesOf6PxOrMore=len(patches) - len(small), patches=patches))
out = dict(tool='pipeline/heads/donnie/tripo/pupil_rim_pale_px.py', still=a.still.split('/')[-1], stillSha256=hashlib.sha256(open(a.still, 'rb').read()).hexdigest(), darkUnderLuminance=a.dark, paleOverTheRimsMedianBy=a.over, eyesFromThePicturesLeft=eyes)
if a.report: json.dump(out, open(a.report, 'w'), indent=1)
print(json.dumps([dict(blackDiscPx=e.get('blackDiscPx'), rimsMedianLuminance=e.get('rimsMedianLuminance'), patchesUnder6Px=e.get('patchesUnder6Px'), pxInThem=e.get('pxInThem'), patchesOf6PxOrMore=e.get('patchesOf6PxOrMore')) for e in eyes]))
