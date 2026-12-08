# tongue_mask.py <still.png> <painted still.png> <box> <name> <unpainted still of the painted head>: the mask is where the painted still
# and the unpainted one differ by over 40 levels in a channel; the tongue's px in a still, told by a second still of the same head with the
# tongue's points (part 3) painted green (pipeline/mouth/paint_parts.py); the field is taken 2 px in from its edge (blends dropped). Scratch.
import sys, numpy as np
from PIL import Image
from scipy.ndimage import binary_erosion
x0, y0, x1, y1 = map(int, sys.argv[3].split(','))
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)[y0:y1, x0:x1]; g = np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(float)[y0:y1, x0:x1]
b = np.asarray(Image.open(sys.argv[5]).convert('RGB')).astype(float)[y0:y1, x0:x1]; m = np.abs(g - b).max(2) > 40; n0 = int(m.sum()); m = binary_erosion(m, iterations=2)
W = np.array([0.2126, 0.7152, 0.0722]); p = a[m]; md = np.median(p, 0); ys, xs = np.nonzero(m)
print('%s: tongue %d px (%d after 2 px in; columns %d-%d, rows %d-%d); RGB %3d %3d %3d, lum %5.1f, r/g %.2f, r/b %.2f' % (sys.argv[4], n0, len(p), xs.min(), xs.max(), ys.min(), ys.max(), md[0], md[1], md[2], md @ W, md[0] / md[1], md[0] / md[2]))
