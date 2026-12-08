#!/usr/bin/env python3
"""stills_differ.py: where two sets of stills of the same faces differ (reads only; numpy, PIL).

    python3 stills_differ.py DIR_A DIR_B [--over 8] [--report r.json] [--sheet s.png --times 6]

For every still name both folders hold (the part of the file's name after the first dot-separated word and the tier, as neck_probe.mjs
writes them: HEAD.TIER.NAME.png), the pixels where any of red, green, blue differs by more than --over (0..255): their count, the box round
them, and the middle colour (median of each channel) of those pixels in A and in B. --sheet lays, for each name that differs, the box
(widened 12 px) of A beside that of B, enlarged --times without smoothing, one name a row, no word in the picture (the builder's own eyes;
its order is the report's order).
What it does not say: which of the two is nearer anything, or why a pixel differs.
"""
import sys, os, json, glob, hashlib
import numpy as np
from PIL import Image
a = sys.argv[1:]
def opt(k, d):
    if k in a:
        i = a.index(k); v = a[i + 1]; del a[i:i + 2]; return v
    return d
over = float(opt('--over', 8)); rep = opt('--report', None); sheet = opt('--sheet', None); times = int(opt('--times', 6)); A, B = a
key = lambda p: '.'.join(os.path.basename(p).split('.')[2:-1])
fa = {key(p): p for p in glob.glob(os.path.join(A, '*.png'))}; fb = {key(p): p for p in glob.glob(os.path.join(B, '*.png'))}; out = []; cells = []
for k in sorted(set(fa) & set(fb)):
    x = np.asarray(Image.open(fa[k]).convert('RGB')).astype(int); y = np.asarray(Image.open(fb[k]).convert('RGB')).astype(int); assert x.shape == y.shape, k
    m = (np.abs(x - y).max(2) > over); n = int(m.sum()); r = dict(still=k, pxThatDiffer=n)
    if n:
        ys, xs = np.nonzero(m); box = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
        r.update(box=box, middleColourA=np.median(x[m], 0).astype(int).tolist(), middleColourB=np.median(y[m], 0).astype(int).tolist())
        if sheet:
            c = [max(box[0] - 12, 0), max(box[1] - 12, 0), min(box[2] + 12, x.shape[1]), min(box[3] + 12, x.shape[0])]
            cells.append([Image.fromarray(v[c[1]:c[3], c[0]:c[2]].astype(np.uint8)).resize(((c[2] - c[0]) * times, (c[3] - c[1]) * times), Image.NEAREST) for v in (x, y)])
    out.append(r)
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
R = dict(tool='pipeline/heads/donnie/tripo/stills_differ.py', a=A, b=B, overOf255=over, stills=len(out), stillsThatDiffer=sum(1 for r in out if r['pxThatDiffer']), rows=out, onlyInA=sorted(set(fa) - set(fb)), onlyInB=sorted(set(fb) - set(fa)))
print(json.dumps(R))
if rep: json.dump(R, open(rep, 'w'), indent=1)
if sheet and cells:
    w = max(c[0].width + c[1].width + 8 for c in cells); h = sum(c[0].height + 8 for c in cells); S = Image.new('RGB', (w, h), (128, 128, 128)); yy = 0
    for c in cells:
        S.paste(c[0], (0, yy)); S.paste(c[1], (c[0].width + 8, yy)); yy += c[0].height + 8
    S.save(sheet)
