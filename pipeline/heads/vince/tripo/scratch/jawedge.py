# jawedge.py <pair.png>: the chin's front edge by height and the under edge of the chin and jaw by y, P2's half and mine (mm; y behind the eye middle, z from the eye line)
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
im = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int)
mpp = 0.4868
def mask(h):
    m = np.abs(h - np.array([209, 205, 206])).max(2) > 16
    m = ndi.binary_fill_holes(ndi.binary_closing(m, iterations=2)); lab, n = ndi.label(m)
    return lab == (1 + np.argmax(ndi.sum(m, lab, range(1, n + 1))))
a, b = mask(im[:, :1200]), mask(im[:, 1200:])
Y = lambda c: round(56.333 + (c - 600) * mpp, 1); Z = lambda r: round(-4 + (448 - r) * mpp, 1)
print('chin front edge by height (y of the first head column):')
for z in range(-140, -190, -6):
    r = int(round(448 - (z + 4) / mpp)); ca, cb = np.where(a[r, :700])[0], np.where(b[r, :700])[0]
    print(' ', z, 'P2', Y(ca.min()) if len(ca) else None, 'mine', Y(cb.min()) if len(cb) else None, round(Y(cb.min()) - Y(ca.min()), 1) if len(ca) and len(cb) else None)
print('under edge by y (z of the lowest head row in rows 700 to 880):')
for y in range(-28, 50, 6):
    c = int(round(600 + (y - 56.333) / mpp))
    def low(m):
        col = m[700:880, c]; rr = np.where(col)[0]
        if not len(rr): return None
        # the first run of head from the top of the window down
        r = rr.min()
        while r < 179 and col[r + 1]: r += 1
        return None if r >= 179 else Z(700 + r)
    za, zb = low(a), low(b)
    print(' ', y, 'P2', za, 'mine', zb, None if None in (za, zb) else round(zb - za, 1))
