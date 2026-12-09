#!/usr/bin/env python3
"""The stitch thread's hue and lightness in a picture, beside the cloth it lies on.

  python3 thread_hue.py "FILE|name|x0,y0,x1,y1" ...

The box holds the twin stitch rows and cloth alone (no skin, no button, no rim). The thread is the 3 in 100 px of the
box with the highest red less blue; the cloth is the box's median. Prints for the thread: median rgb, luma, hue in
degrees and saturation (HSV), red over green, green over blue; for the cloth: rgb, luma, hue; and the thread's luma
over the cloth's and its hue less the cloth's. The lights of the pictures differ: the last two say it beside the cloth."""
import sys, colorsys
import numpy as np
from PIL import Image
lum = lambda c: 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
def hsv(c): h, s, v = colorsys.rgb_to_hsv(*(c / 255.0)); return h * 360, s
for a in [a for a in sys.argv[1:] if '|' in a]:
    f, name, box = a.split('|'); x0, y0, x1, y1 = [int(v) for v in box.split(',')]
    p = np.asarray(Image.open(f).convert('RGB')).astype(float)[y0:y1, x0:x1].reshape(-1, 3)
    rb = p[:, 0] - p[:, 2]; t = np.median(p[rb >= np.quantile(rb, 0.97)], 0); c = np.median(p, 0); th, ts = hsv(t); ch, cs = hsv(c)
    print(f"{name} ({len(p)} px): thread {t[0]:.0f}, {t[1]:.0f}, {t[2]:.0f}, luma {lum(t):.0f}, hue {th:.0f} deg, saturation {ts:.2f}, red over green {t[0] / t[1]:.2f}, green over blue {t[1] / t[2]:.2f} | "
          f"cloth {c[0]:.0f}, {c[1]:.0f}, {c[2]:.0f}, luma {lum(c):.0f}, hue {ch:.0f} deg | thread over cloth {lum(t) / lum(c):.2f}, hue less the cloth's {((th - ch + 180) % 360) - 180:+.0f} deg")
