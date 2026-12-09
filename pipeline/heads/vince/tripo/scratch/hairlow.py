# hairlow.py <pair.png>: lowest hair row by column (as z mm under the eye line, by y mm behind the eye middle) behind the ear, P2 and mine
import sys, numpy as np
from PIL import Image
im = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)
mpp = 0.4868
def low(half):
    dark = half.max(axis=2) < 80
    out = {}
    for y in range(120, 186, 5):
        c = int(round(600 + (y - 56.333) / mpp))
        rows = np.where(dark[560:760, c])[0]
        # the lowest dark row that belongs to a run of at least 6
        r = None
        for k in rows[::-1]:
            if dark[560 + k - 6:560 + k + 1, c].all(): r = 560 + k; break
        out[y] = None if r is None else round(-4 + (448 - r) * mpp, 1)
    return out
a, b = low(im[:, :1200]), low(im[:, 1200:])
for y in a: print(y, 'P2', a[y], 'mine', b[y], None if None in (a[y], b[y]) else round(b[y] - a[y], 1))
