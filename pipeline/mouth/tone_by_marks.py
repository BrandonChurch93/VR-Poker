# tone_by_marks.py <still.png> <the same still of the marked file> <name>: the lit tone of each row of teeth over the chin's
# skin, the px told by the marks (tone_marker.py), the tones read from the unmarked still.
import sys, numpy as np
from PIL import Image
from scipy.ndimage import binary_erosion
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float); m = np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(float)
lum = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
rel = (a - m) / np.maximum(a, 12); most = rel.argmax(2); changed = rel.max(2) > 0.2
def mask(k):
    # the px whose colour changed with the marks, told by the channel that fell the most (a bright px falls in all
    # three under the page's tone curve, so the other two are not asked to stand still)
    return binary_erosion(changed & (most == k), iterations=1)
up, lo, chin = mask(0), mask(1), mask(2)
med = lambda k: float(np.median(lum[k])) if k.sum() >= 30 else float('nan')
u, l, c = med(up), med(lo), med(chin)
print(f"{sys.argv[3]} | chin skin lum {c:.1f} ({int(chin.sum())} px) | upper row lum {u:.1f} ({int(up.sum())} px) over skin {u / c:.2f} | lower row lum {l:.1f} ({int(lo.sum())} px) over skin {l / c:.2f}")
