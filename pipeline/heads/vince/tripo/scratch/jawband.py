# jawband.py <pair.png>: by column y, the darkest height between the cheek and the collar (the jaw's shaded edge) with the brightness 16 mm over it, at it and 12 mm under it; P2's half and mine
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
im = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)
mpp = 0.4868
def read(h, y):
    c = int(round(600 + (y - 56.333) / mpp))
    g = ndi.uniform_filter(h.mean(2), 9)[:, c]
    sk = (h[:, c, 0] - h[:, c, 2] > 28) & (h[:, c].max(1) > 70)          # skin: red over blue, not hair
    zs = np.arange(-104, -182, -2.0); rs = np.round(448 - (zs + 4) / mpp).astype(int)
    ok = np.array([sk[r - 6:r + 7].all() for r in rs])
    if ok.sum() < 6: return None
    v = np.where(ok, g[rs], 999); k = int(np.argmin(v)); z = zs[k]
    up = g[int(round(448 - (z + 16 + 4) / mpp))]; dn_r = int(round(448 - (z - 12 + 4) / mpp))
    return (z, int(up), int(v[k]), int(g[dn_r]) if sk[dn_r] else None, float(zs[ok].min()))
for y in range(20, 112, 8):
    a, b = read(im[:, :1200], y), read(im[:, 1200:], y)
    print(y, 'P2', a, 'mine', b)
