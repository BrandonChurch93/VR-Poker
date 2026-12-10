# tilt.py A B: the coarse tilt the creases add: rms of (B - A) of the normal picture's two slope channels, smoothed over 1/64 of the picture
import sys, numpy as np
from PIL import Image
from scipy import ndimage
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float); b = np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(float)
s = a.shape[0] / 64.0
for c, n in ((0, 'r'), (1, 'g')):
    d = ndimage.gaussian_filter(b[..., c] - a[..., c], s / 4)
    print(n, a.shape, 'rms of the smoothed change %.2f of 255, max %.1f' % (d.std(), abs(d).max()))
