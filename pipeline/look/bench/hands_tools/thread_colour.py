"""The stitch thread's colour at its middle, in a picture.

  python3 thread_colour.py "FILE|name|x0,y0,x1,y1" ...

The box holds the twin stitch rows and cloth, no skin and no button, the rows running more up the picture than across
it. On every line of the box the two px with the highest red less blue are taken (one for each row); of those, the
half with the higher red less blue are the stitches (the other half are the gaps between them). Prints their median
rgb and luma, the cloth's (the box's median), the thread's luma over the cloth's, and red over green and green over
blue of the thread: what colour it is, whatever the light.
"""
import sys
import numpy as np
from PIL import Image

lum = lambda c: 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
for a in [a for a in sys.argv[1:] if '|' in a]:
    f, name, box = a.split('|')
    x0, y0, x1, y1 = [int(v) for v in box.split(',')]
    p = np.asarray(Image.open(f).convert('RGB')).astype(float)[y0:y1, x0:x1]
    rb = p[..., 0] - p[..., 2]
    cloth = np.median(p.reshape(-1, 3), 0)
    best = np.array([p[y, k] for y in range(p.shape[0]) for k in np.argsort(rb[y])[-2:]])
    r = best[:, 0] - best[:, 2]
    m = np.median(best[r >= np.median(r)], 0)
    print(f"{name}: thread {m[0]:.0f}, {m[1]:.0f}, {m[2]:.0f} (luma {lum(m):.0f}); cloth {cloth[0]:.0f}, {cloth[1]:.0f}, {cloth[2]:.0f} (luma {lum(cloth):.0f}); "
          f"thread over cloth {lum(m) / lum(cloth):.2f}; red over green {m[0] / m[1]:.2f}, green over blue {m[1] / m[2]:.2f}")
