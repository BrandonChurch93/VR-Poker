#!/usr/bin/env python3
"""still_diff.py: how many px of two stills of one camera differ, and where (numpy, PIL; reads only).

    python3 still_diff.py A.png B.png [A2.png B2.png ..] [--over 8,40] [--box x0,y0,x1,y1] [--report r.json]

For each pair: the px whose largest channel difference is over each level of --over, and the box round the px over the first level.
"""
import argparse, json, os
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('stills', nargs='+'); ap.add_argument('--over', default='8,40'); ap.add_argument('--box'); ap.add_argument('--report'); a = ap.parse_args()
lv = [int(v) for v in a.over.split(',')]; out = []
for i in range(0, len(a.stills), 2):
    A = np.asarray(Image.open(a.stills[i]).convert('RGB')).astype(int); B = np.asarray(Image.open(a.stills[i + 1]).convert('RGB')).astype(int); ox = oy = 0
    if a.box: x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; A = A[y0:y1, x0:x1]; B = B[y0:y1, x0:x1]; ox, oy = x0, y0
    d = np.abs(A - B).max(2); ys, xs = np.nonzero(d > lv[0])
    out.append(dict(a=os.path.basename(a.stills[i]), b=os.path.basename(a.stills[i + 1]), px=list(A.shape[1::-1]), pxOver={str(l): int((d > l).sum()) for l in lv},
                    boxOfThePxOverTheFirst=[int(xs.min()) + ox, int(ys.min()) + oy, int(xs.max()) + ox, int(ys.max()) + oy] if len(xs) else None, most=int(d.max())))
rep = dict(tool='pipeline/heads/donnie/tripo/still_diff.py', pairs=out)
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps(rep))
