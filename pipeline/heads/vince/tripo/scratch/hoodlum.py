# hoodlum.py <pair.png> [before_pair.png]: linear luminance down three columns over each eye, sheet | this (| before)
import sys, numpy as np
from PIL import Image
def lin(p):
    a = np.asarray(Image.open(p).convert('RGB')).astype(float) / 255
    a = np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
    return a @ np.array([0.2126, 0.7152, 0.0722])
ims = [lin(p) for p in sys.argv[1:]]
cols = {'R': (497, 517, 537), 'L': (663, 683, 703)}
for e, cs in cols.items():
    for c in cs:
        print(e, 'col', c)
        rows = []
        for y in range(316, 400, 4):
            v = [ims[0][y:y + 4, c - 4:c + 5].mean(), ims[0][y:y + 4, 1200 + c - 4:1200 + c + 5].mean()] + [im[y:y + 4, 1200 + c - 4:1200 + c + 5].mean() for im in ims[1:]]
            rows.append('%d:' % y + '/'.join('%.2f' % x for x in v))
        print('  ' + ' '.join(rows))
