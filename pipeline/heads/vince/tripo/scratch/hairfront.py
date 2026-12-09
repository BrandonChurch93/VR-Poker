# hairfront.py <pair.png>: behind the ear, the hair's front edge (y mm behind the eye middle) by height z, P2 and mine
import sys, numpy as np
from PIL import Image
im = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)
mpp = 0.4868
def front(half):
    dark = half.max(axis=2) < 80
    out = {}
    for z in range(-30, -126, -6):
        r = int(round(448 - (z + 4) / mpp))
        c0 = int(round(600 + (112 - 56.333) / mpp))
        y = None
        for c in range(c0, 1150):
            if dark[r, c:c + 10].all(): y = round(56.333 + (c - 600) * mpp, 1); break
        out[z] = y
    return out
a, b = front(im[:, :1200]), front(im[:, 1200:])
for z in a: print(z, 'P2', a[z], 'mine', b[z], None if None in (a[z], b[z]) else round(b[z] - a[z], 1))
