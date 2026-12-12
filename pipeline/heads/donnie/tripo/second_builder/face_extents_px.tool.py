#!/usr/bin/env python3
"""Extents of a face's parts in a picture, by sums. Lum = .299R+.587G+.114B.

usage: face_extents_px.tool.py PICTURE KIND x0,x1,y0,y1 THR
 KIND dark : px under THR in the box: count, middle (mean x, mean y), the
             box about them, and the mean count of such px in a column that
             has any (a thickness).
 KIND run  : in the box's rows, for each row the longest run of px of THR or
             more in Lum; prints the median run's two ends and length.
 KIND skin : as run, but a px counts when R-B is 35 or more and (R is 160
             or more or R-G is 55 or more); THR is not used. Skin, not
             hair, the room's wall or a grey ground.
 KIND mean : the box's mean R, G, B (THR is not used).
 KIND deep : px in the box with R-G of 60 or more and G under THR: a deep
             red; count and the box about them. THR is set as a share of
             the same picture's forehead's mean G, said where used.
 KIND red  : px in the box with R-G of THR or more: count, box about them.
prints one json line.
"""
import sys, json
import numpy as np
from PIL import Image

def main():
    p, kind, box, thr = sys.argv[1:5]
    x0, x1, y0, y1 = [int(v) for v in box.split(',')]; thr = float(thr)
    a = np.asarray(Image.open(p).convert('RGB')).astype(np.float64)[y0:y1 + 1, x0:x1 + 1]
    lum = a[..., 0] * .299 + a[..., 1] * .587 + a[..., 2] * .114
    r = {'picture': p.split('/')[-1], 'kind': kind, 'box': [x0, x1, y0, y1], 'thr': thr}
    if kind == 'mean':
        r['meanRGB'] = [round(float(a[..., i].mean()), 1) for i in range(3)]
    elif kind in ('dark', 'red', 'deep'):
        if kind == 'dark': m = lum < thr
        elif kind == 'red': m = (a[..., 0] - a[..., 1]) >= thr
        else: m = ((a[..., 0] - a[..., 1]) >= 60) & (a[..., 1] < thr)
        ys, xs = np.nonzero(m)
        r['count'] = int(m.sum())
        if len(xs):
            r['middle'] = [round(float(xs.mean()) + x0, 1), round(float(ys.mean()) + y0, 1)]
            r['boxAbout'] = [int(xs.min()) + x0, int(xs.max()) + x0, int(ys.min()) + y0, int(ys.max()) + y0]
            r['wide'] = int(xs.max() - xs.min() + 1); r['tall'] = int(ys.max() - ys.min() + 1)
            c = m.sum(0); r['meanInAColumnThatHasAny'] = round(float(c[c > 0].mean()), 1)
    elif kind in ('run', 'skin'):
        rows = []
        for j in range(lum.shape[0]):
            m = (lum[j] >= thr) if kind == 'run' else ((a[j, :, 0] - a[j, :, 2] >= 35) & ((a[j, :, 0] >= 160) | (a[j, :, 0] - a[j, :, 1] >= 55))); best = (0, 0, 0); i = 0; n = len(m)
            while i < n:
                if m[i]:
                    k = i
                    while k < n and m[k]: k += 1
                    if k - i > best[0]: best = (k - i, i + x0, k - 1 + x0)
                    i = k
                else: i += 1
            rows.append(best)
        rows.sort(); b = rows[len(rows) // 2]
        r['medianRun'] = {'from': b[1], 'to': b[2], 'long': b[0]}; r['rows'] = len(rows)
    print(json.dumps(r))
main()
