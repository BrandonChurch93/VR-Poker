# sheet.py DIR...: the tile's reads as tests/hands.denim-weave.test.ts reads them (grid.py's sheet of Dec 9), on DIR/denim_color.png
import sys, numpy as np
from PIL import Image
from scipy import ndimage
def blur(a, s):
    r = int(np.ceil(3 * s)); k = np.exp(-0.5 * (np.arange(-r, r + 1) / s) ** 2); k /= k.sum()
    return ndimage.correlate1d(ndimage.correlate1d(a, k, axis=1, mode='nearest'), k, axis=0, mode='nearest')
def sheet(f):
    p = np.asarray(Image.open(f).convert('RGB')).astype(float); L = 0.2126 * p[..., 0] + 0.7152 * p[..., 1] + 0.0722 * p[..., 2]; n = L.shape[0]
    a = L[:int(np.floor(n * 0.78))]; s = 0.03 * n / np.pi; sm = blur(a, s); wd = blur(a, 4 * s); k = int(np.ceil(3 * s)); c = (sm - wd)[k:-k, k:-k]; fine = (a - sm)[k:-k, k:-k]; mid = np.median(sm[k:-k, k:-k])
    b = L[:int(np.floor(n * 0.74))]; t = n / 1024; nr = blur(b, 3 * t); w2 = blur(b, 15 * t); k2 = int(np.ceil(45 * t)); v = ((nr - w2) / np.maximum(1, w2))[k2:-k2, k2:-k2]
    return fine.std() / mid, c.std() / mid, v.std(), 100 * (v <= -0.05).mean()
if __name__ == '__main__':
    for d in sys.argv[1:]:
        f, c, m, dk = sheet(d + '/denim_color.png')
        bad = [n for n, ok in (('coarse', 0.034 <= c <= 0.044), ('mottle', m <= 0.027), ('dark', dk <= 3.0)) if not ok]
        print('%s | fine %.3f, coarse %.4f, mottle %.4f, dark %.2f %% | %s' % (d.split('/')[-1], f, c, m, dk, 'outside: ' + ', '.join(bad) if bad else 'inside the three bars'))
