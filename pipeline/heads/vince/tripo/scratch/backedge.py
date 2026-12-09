# backedge.py <pair.png>: back edge (mm behind the eye middle) by height (mm from the eye line), P2's half and mine
import sys, numpy as np
from PIL import Image
im = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)
mpp = 0.4868
def edge(half):
    bg = np.median(half[5:60, 5:200].reshape(-1, 3), axis=0)
    m = np.abs(half - bg).max(axis=2) > 26
    out = {}
    for z in (-40,-50,-58.5,-68,-78,-88,-97.5,-107,-112,-117,-122,-127,-131.6,-136.4,-141.3,-146,-151):
        r = int(round(448 - (z + 4) / mpp))
        cols = np.where(m[r, 500:1150])[0]
        if len(cols):
            c = cols.max() + 500; out[z] = (round(56.333 + (c - 600) * mpp, 1), tuple(int(v) for v in half[r, c - 4]))
    return out
a, b = edge(im[:, :1200]), edge(im[:, 1200:])
for z in a:
    print(z, 'P2', a[z][0], 'mine', b.get(z, (None,))[0], 'diff', round(b[z][0] - a[z][0], 1) if z in b else None, a[z][1], b.get(z, (0, 0))[1])
