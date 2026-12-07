#!/usr/bin/env python3
"""c505row.py <dir with frame54..57.png> [x0,y0,x1,y1]: the row of B2008 (4): px under lum 20 (Rec. 709 weights on the 8-bit values) in the corner box
(x 670..729, y 440..489) of each frame of C5.05 from the sound's owner's eye; and, with a `count` dir beside `plain`, what the mask shows at those px."""
import sys, numpy as np
from PIL import Image
d = sys.argv[1]; b = [int(v) for v in sys.argv[2].split(',')] if len(sys.argv) > 2 else [670, 440, 729, 489]
for i in (54, 55, 56, 57):
    a = np.array(Image.open(f'{d}/frame{i}.png').convert('RGB')).astype(float)[b[1]:b[3] + 1, b[0]:b[2] + 1]
    l7 = a @ np.array([0.2126, 0.7152, 0.0722]); l6 = a @ np.array([0.299, 0.587, 0.114])
    print(f"frame {i}: px under lum 20: {int((l7 < 20).sum())} (Rec. 709), {int((l6 < 20).sum())} (0.299, 0.587, 0.114); darkest lum {l7.min():.1f}; box {b}")
