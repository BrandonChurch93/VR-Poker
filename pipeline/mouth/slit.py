#!/usr/bin/env python3
"""slit.py still[,still...] x0,y0,x1,y1 [limit] : the black slit between the upper row of teeth and the upper lip on a
game still. Teeth: green over red above 0.78 and Y above 80. In every column of the upper row: the run of px right above
the row's top whose Y (Rec. 709, 0 to 255) is under the limit (20 unless given). Prints the columns of the upper row,
the slit's px in all (the sum of the runs), its mean height over the row's columns and its tallest run."""
import sys, numpy as np
from PIL import Image
W = np.array([0.2126, 0.7152, 0.0722])
def read(p, box, limit=20):
    x0, y0, x1, y1 = box
    a = np.asarray(Image.open(p).convert('RGB')).astype(float)[y0:y1, x0:x1]; l = a @ W; gr = a[..., 1] / np.maximum(a[..., 0], 1)
    teeth = (gr > 0.78) & (l > 80); dark = l < limit
    cols = np.nonzero(teeth.sum(0) >= 3)[0]
    if not len(cols): return None
    ys = np.nonzero(teeth.any(1))[0]; mid = (ys.min() + ys.max()) / 2
    out = []
    for c in cols:
        t = np.nonzero(teeth[:, c])[0]
        if t[0] >= mid: continue
        k = t[0]
        while k - 1 >= 0 and dark[k - 1, c]: k -= 1
        out.append(t[0] - k)
    if not out: return None
    o = np.array(out)
    return dict(upperRowColumns=len(o), slitPx=int(o.sum()), meanPx=round(float(o.mean()), 2), tallestPx=int(o.max()), columnsWithASlit=int((o > 0).sum()), limit=limit)
if __name__ == '__main__':
    box = [int(v) for v in sys.argv[2].split(',')]; lim = float(sys.argv[3]) if len(sys.argv) > 3 else 20
    for p in sys.argv[1].split(','): print(p.split('/')[-1], read(p, box, lim))
