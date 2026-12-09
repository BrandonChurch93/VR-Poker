"""The cuff's brass button in a picture: how large, what shape, what colour, how even.

  python3 button_measure.py "FILE|name|x0,y0,x1,y1" ... [--over 55]

The box holds the button and cloth, no skin. Brass is every px whose red less blue is at least `--over` (the cloth is
under 0, the thread about 20 to 50); it is opened by 1 px (stitches fall out) and its largest piece is kept. Prints:
its px, how long and how wide it is along its own two axes (px) and wide over long, its median rgb with red over
green and green over blue, and how even it is: the 98th percentile of its luma over its median (a bright spot), the
2nd over its median (a dark side), and the share of its px lighter than 1.25 and darker than 0.75 of the median.
"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

OVER = float(sys.argv[sys.argv.index('--over') + 1]) if '--over' in sys.argv else 55.0
for a in [a for a in sys.argv[1:] if '|' in a]:
    f, name, box = a.split('|')
    x0, y0, x1, y1 = [int(v) for v in box.split(',')]
    p = np.asarray(Image.open(f).convert('RGB')).astype(float)[y0:y1, x0:x1]
    m = ndi.binary_opening((p[..., 0] - p[..., 2]) >= OVER, iterations=1)
    lab, n = ndi.label(m)
    if n == 0:
        print(f"{name}: no brass"); continue
    k = 1 + int(np.argmax(ndi.sum(m, lab, range(1, n + 1))))
    m = lab == k
    ys, xs = np.nonzero(m)
    q = np.stack([xs - xs.mean(), ys - ys.mean()], 1)
    w, v = np.linalg.eigh(q.T @ q / len(q))
    along, across = q @ v[:, 1], q @ v[:, 0]
    long_, wide = np.ptp(along) + 1, np.ptp(across) + 1
    c = p[m]; L = c @ [0.2126, 0.7152, 0.0722]; med = np.median(c, 0); Lm = np.median(L)
    print(f"{name}: {m.sum()} px, {long_:.0f} x {wide:.0f} px (wide over long {wide / long_:.2f}), middle at {x0 + xs.mean():.0f}, {y0 + ys.mean():.0f}; "
          f"rgb {med[0]:.0f}, {med[1]:.0f}, {med[2]:.0f} (luma {Lm:.0f}); red over green {med[0] / med[1]:.2f}, green over blue {med[1] / med[2]:.2f}; "
          f"98th over median {np.percentile(L, 98) / Lm:.2f}, 2nd over median {np.percentile(L, 2) / Lm:.2f}; "
          f"lighter than 1.25: {np.mean(L > 1.25 * Lm):.2f}, darker than 0.75: {np.mean(L < 0.75 * Lm):.2f}")
