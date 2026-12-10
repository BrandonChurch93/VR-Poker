#!/usr/bin/env python3
"""Second builder, B5910 (3): a read of two stills, no head file read or changed.

Given the file's still and the marked copy's still of one draw (the same page, look and
camera; the marked copy differs from the file only in the ball's paint), and an eye's box
as the lid reader printed it, this counts inside the box:
  - px where the two stills differ (the reader's ball px, by the mark);
  - px where the two stills are ALIKE (every channel within --alike) and whose lum in the
    file's still is over each of --lums, and that have a differing px both left and right
    of them on their line or both above and below in their column (they lie inside the ball's px);
  - the columns those px stand in.
Lum = 0.2126 R + 0.7152 G + 0.0722 B of the 8-bit still. Writes valid JSON.
"""
import argparse, json, hashlib
import numpy as np
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('file_still'); ap.add_argument('marked_still')
ap.add_argument('--box', action='append', required=True, help='x0,y0,x1,y1 (ends counted in); may be given more than once')
ap.add_argument('--alike', type=int, default=2)
ap.add_argument('--lums', default='120,150,180,200')
ap.add_argument('--report', required=True)
a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
A = np.asarray(Image.open(a.file_still).convert('RGB')).astype(int)
B = np.asarray(Image.open(a.marked_still).convert('RGB')).astype(int)
assert A.shape == B.shape
lum = 0.2126 * A[..., 0] + 0.7152 * A[..., 1] + 0.0722 * A[..., 2]
differ = (np.abs(A - B).max(axis=2) > a.alike)
out = {'tool': 'pipeline/heads/donnie/tripo/second_builder/px_alike_and_bright_inside_the_eyes_box.py',
       'fileStill': {'file': a.file_still, 'sha256': sha(a.file_still)},
       'markedStill': {'file': a.marked_still, 'sha256': sha(a.marked_still)},
       'alikeWithin': a.alike, 'boxes': []}
for bx in a.box:
    x0, y0, x1, y1 = [int(v) for v in bx.split(',')]
    d = differ[y0:y1 + 1, x0:x1 + 1]
    l = lum[y0:y1 + 1, x0:x1 + 1]
    h, w = d.shape
    inside = np.zeros_like(d)
    for y in range(h):
        for x in range(w):
            if d[y, x]:
                continue
            lr = d[y, :x].any() and d[y, x + 1:].any()
            ud = d[:y, x].any() and d[y + 1:, x].any()
            inside[y, x] = lr or ud
    row = {'boxPx': [x0, y0, x1, y1], 'pxThatDiffer': int(d.sum()), 'pxAlikeInsideTheBallsPx': int(inside.sum()), 'overLum': {}}
    for t in [float(v) for v in a.lums.split(',')]:
        m = inside & (l > t)
        ys, xs = np.nonzero(m)
        row['overLum'][str(int(t))] = {'px': int(m.sum()), 'columns': sorted(set(int(x0 + x) for x in xs)),
                                       'mostLum': round(float(l[m].max()), 1) if m.any() else None}
    out['boxes'].append(row)
    print(bx, 'differ', row['pxThatDiffer'], 'alike inside', row['pxAlikeInsideTheBallsPx'],
          ' '.join(f"over {k}: {v['px']} cols {v['columns']}" for k, v in row['overLum'].items())[:400])
json.dump(out, open(a.report, 'w'), indent=1)
