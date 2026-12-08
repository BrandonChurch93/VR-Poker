"""still_px.py: colours of chosen px on stills of one camera (numpy, PIL; reads only).

    python3 still_px.py --where A.png,B.png [--over 8] --read X.png Y.png .. [--box x0,y0,x1,y1] [--lum 20] [--report r.json]
    python3 still_px.py --darkest 100 --box x0,y0,x1,y1 --read X.png Y.png .. [--report r.json]

--where A,B: the px read are those where stills A and B differ by over --over levels in any channel (inside --box if given): the place a
part stands that one of the two draws and the other does not. For each still of --read: their count, mean colour, mean luminance (Rec. 709
weights on the picture's own values, 0 to 255) and how many lie over --lum.
--darkest N: for each still of --read, inside --box: the mean luminance of its N darkest px, the luminance of the N-th, and how many px of
the box lie under a luminance of 2 and of 10 (B1522 (5): the mean of the lining's darkest 100 px).
"""
import argparse, json, os
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--where'); ap.add_argument('--over', type=float, default=8); ap.add_argument('--read', nargs='+', required=True)
ap.add_argument('--box'); ap.add_argument('--lum', type=float, default=20); ap.add_argument('--darkest', type=int); ap.add_argument('--report'); a = ap.parse_args()
rd = lambda p: np.asarray(Image.open(p).convert('RGB')).astype(np.float64); lum = lambda x: 0.2126 * x[..., 0] + 0.7152 * x[..., 1] + 0.0722 * x[..., 2]
first = rd(a.read[0]); k = np.ones(first.shape[:2], bool)
if a.box:
    x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; k[:] = False; k[y0:y1, x0:x1] = True
out = {'tool': 'pipeline/heads/donnie/tripo/still_px.py', 'box': a.box, 'stills': {}}
if a.where:
    A, B = [rd(p) for p in a.where.split(',')]; m = (np.abs(A - B).max(2) > a.over) & k; ys, xs = np.nonzero(m)
    out.update(where=[os.path.basename(p) for p in a.where.split(',')], overLevels=a.over, px=int(m.sum()), boxOfThePx=[int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if len(xs) else None, luminanceBar=a.lum)
    for p in a.read:
        v = rd(p)[m]; L = lum(v); out['stills'][os.path.basename(p)] = {'meanColour': [round(float(c), 1) for c in v.mean(0)] if len(v) else None, 'meanLuminance': round(float(L.mean()), 1) if len(v) else None, 'pxOverTheBar': int((L > a.lum).sum())}
if a.darkest:
    out['darkestN'] = a.darkest
    for p in a.read:
        L = np.sort(lum(rd(p))[k]); out['stills'].setdefault(os.path.basename(p), {}).update(meanLuminanceOfTheDarkestN=round(float(L[:a.darkest].mean()), 3), luminanceOfTheNth=round(float(L[a.darkest - 1]), 2), pxOfTheBoxUnder2=int((L < 2).sum()), pxOfTheBoxUnder10=int((L < 10).sum()), pxOfTheBox=int(len(L)))
print(json.dumps(out, indent=1))
if a.report: json.dump(out, open(a.report, 'w'), indent=1)
