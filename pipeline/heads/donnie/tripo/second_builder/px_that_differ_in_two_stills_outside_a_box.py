#!/usr/bin/env python3
"""px_that_differ_in_two_stills_outside_a_box.py: a READER (second builder). It changes nothing and judges nothing.

    python3 -B px_that_differ_in_two_stills_outside_a_box.py --a A.png --b B.png --box x0,y0,x1,y1 [--report r.json]

Of two stills of one size: how many px differ (the greatest of the three colours' differences over 0), how many of them lie
outside the box (x0..x1, y0..y1, both ends in it), the greatest difference of 255 outside it, how many outside differ by over 8
of 255, the box that holds the px outside, and the first twelve of them (x, y, difference).
"""
import argparse, hashlib, json, os
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--a', required=True); ap.add_argument('--b', required=True); ap.add_argument('--box', required=True); ap.add_argument('--report', default=''); g = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); x0, y0, x1, y1 = [int(v) for v in g.box.split(',')]
a = np.asarray(Image.open(g.a).convert('RGB')).astype(int); b = np.asarray(Image.open(g.b).convert('RGB')).astype(int)
if a.shape != b.shape: raise SystemExit('the two stills are not of one size; stopped')
d = np.abs(a - b).max(2); ys, xs = np.nonzero(d); out = (xs < x0) | (xs > x1) | (ys < y0) | (ys > y1); v = d[ys[out], xs[out]]
r = dict(tool='pipeline/heads/donnie/tripo/second_builder/px_that_differ_in_two_stills_outside_a_box.py', a=dict(file=os.path.basename(g.a), sha256=sha(g.a)), b=dict(file=os.path.basename(g.b), sha256=sha(g.b)),
         box=[x0, y0, x1, y1], pxThatDiffer=int(len(xs)), ofThemOutsideTheBox=int(out.sum()), greatestDifferenceOf255OutsideTheBox=int(v.max()) if out.any() else 0, outsideByOver8Of255=int((v > 8).sum()),
         theBoxThatHoldsThoseOutside=[int(xs[out].min()), int(ys[out].min()), int(xs[out].max()), int(ys[out].max())] if out.any() else None,
         theFirstTwelveOutside=[[int(x), int(y), int(d[y, x])] for x, y in zip(xs[out][:12], ys[out][:12])])
print({k: r[k] for k in ('pxThatDiffer', 'ofThemOutsideTheBox', 'greatestDifferenceOf255OutsideTheBox', 'outsideByOver8Of255', 'theBoxThatHoldsThoseOutside')})
if g.report: json.dump(r, open(g.report, 'w'), indent=1)
