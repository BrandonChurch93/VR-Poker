# python3 fall_ref_measure.py /tmp/COPY_OF_H5.png /tmp/COPY_OF_H3.png : the forearm's fall on the approved pictures (copies in /tmp only):
# median luma of the sleeve's blue cloth in eight equal bands from the cuff's seam (band 1) to where the picture cuts the forearm (band 8),
# and band 2 over band 6, as fall_measure.py reads it on our stills. The seams' places are read off the pictures by hand.
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
def cloth(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; return (b > r * 1.12) & (b > g) & (b > 25)
def bands(L, m, d, d0, d1, name):
    e = np.linspace(d0, d1, 9); v = [float(np.median(L[m & (d >= e[i]) & (d < e[i + 1])])) for i in range(8)]
    print(name, ' '.join('%5.1f' % x for x in v), ' band 2 / band 6 %.2f, band 1 / least %.2f, px %d' % (v[1] / v[5], v[0] / min(v), int((m & (d >= d0) & (d < d1)).sum()))); return v[1] / v[5]
a = np.asarray(Image.open(sys.argv[1]).convert('RGB'), dtype=float); H, W = a.shape[:2]; L = a @ [0.2126, 0.7152, 0.0722]; yy, xx = np.mgrid[0:H, 0:W]; m = cloth(a)
# right sleeve: the seam runs from (2245, 1230) to (2215, 1480); the forearm lies to its right, to the picture's edge
d = xx - (2245 + (yy - 1230) * (2215 - 2245) / 250.0); bands(L, m & (xx > 2150) & (yy > 1200), d, 10, 2720 - 2230, 'H5 right')
# left sleeve: the seam runs from (265, 1300) to (410, 1470); the forearm lies down and left of it, to the picture's corner
s = np.array([410 - 265, 1470 - 1300], float); s /= np.hypot(*s); n = np.array([-s[1], s[0]])
d = (xx - 265) * n[0] + (yy - 1300) * n[1]; far = float(d[H - 1, 0]); bands(L, m & (xx < 620) & (yy > 1150), d, 10, far, 'H5 left (normal %.2f,%.2f far %d)' % (n[0], n[1], far))
a = np.asarray(Image.open(sys.argv[2]).convert('RGB'), dtype=float); H, W = a.shape[:2]; L = a @ [0.2126, 0.7152, 0.0722]; yy, xx = np.mgrid[0:H, 0:W]; m = cloth(a)
out = []
for i, (x0, x1) in enumerate(((150, 520), (660, 1040), (1170, 1530), (1680, 2040), (2190, 2560))):
    out.append(bands(L, m & (xx >= x0) & (xx < x1), yy.astype(float), 1140, H, 'H3 sleeve %d' % (i + 1)))
print('H3 median %.2f' % np.median(out))
