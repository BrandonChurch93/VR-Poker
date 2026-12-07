"""Twin stitch rows in a picture: how far apart, how wide, what colour.

  python3 stitch_rows.py "FILE|name|x0,y0,x1,y1" ... [--over 25]

The box holds the twin rows and cloth, no skin and no button. Thread is every px whose red less blue is at least
`--over` above the box's median (the cloth). The rows' run is the thread px's main axis; across it the thread px are
counted in bins of half a px, the two tallest peaks are the rows, each row's width is taken at half its height.
Prints: px apart, each width, the thread's median rgb with its red less blue, the cloth's median rgb with its.
"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

OVER = float(sys.argv[sys.argv.index('--over') + 1]) if '--over' in sys.argv else 25.0
for a in [a for a in sys.argv[1:] if '|' in a]:
    f, name, box = a.split('|'); x0, y0, x1, y1 = [int(v) for v in box.split(',')]
    im = np.asarray(Image.open(f).convert('RGB'), dtype=float)[y0:y1, x0:x1]
    rb = im[..., 0] - im[..., 2]; cloth = np.median(rb); th = rb >= cloth + OVER
    ys, xs = np.nonzero(th)
    if len(xs) < 20:
        print(f'{name}: thread px {len(xs)}: no rows read (cloth red less blue {cloth:+.0f})'); continue
    P = np.stack([xs, ys], 1).astype(float); c = P.mean(0); w, v = np.linalg.eigh((P - c).T @ (P - c))
    across = (P - c) @ v[:, 0]
    h, e = np.histogram(across, bins=np.arange(across.min() - 1, across.max() + 1.5, 0.5)); s = ndi.gaussian_filter1d(h.astype(float), 1.0)
    pk = [i for i in range(1, len(s) - 1) if s[i] >= s[i - 1] and s[i] > s[i + 1] and s[i] > 0.3 * s.max()]
    pk = sorted(sorted(pk, key=lambda i: -s[i])[:2])
    wide = []
    for i in pk:
        lo = i
        while lo > 0 and s[lo] > s[i] / 2: lo -= 1
        hi = i
        while hi < len(s) - 1 and s[hi] > s[i] / 2: hi += 1
        wide.append((hi - lo) * 0.5)
    t = np.median(im[th], 0); cl = np.median(im[~th], 0)
    apart = (pk[1] - pk[0]) * 0.5 if len(pk) == 2 else float('nan')
    print(f'{name}: rows {len(pk)}, apart {apart:.1f} px, wide ' + ', '.join(f'{x:.1f}' for x in wide) + f' px; thread rgb {t[0]:.0f}, {t[1]:.0f}, {t[2]:.0f} (red less blue {t[0]-t[2]:+.0f}); cloth rgb {cl[0]:.0f}, {cl[1]:.0f}, {cl[2]:.0f} ({cl[0]-cl[2]:+.0f}); thread px {len(xs)}; run at {np.degrees(np.arctan2(v[1,1], v[0,1])):.0f} deg')
