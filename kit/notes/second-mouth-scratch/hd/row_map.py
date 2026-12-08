# row_map.py <name> <tier> <rows y,y,..>: along px rows of the seat box, what stands there: T upper teeth, g gum, o the piece's other parts (dark if lum under 45: O), . skin
import sys, numpy as np
from PIL import Image
n, t = sys.argv[1:3]; x0, y0, x1, y1 = 617, 475, 937, 693
cut = lambda k: np.asarray(Image.open(f'stS/{k}_{t}_laugh.png').convert('RGB')).astype(float)[y0:y1, x0:x1]
a = cut(n); d = lambda k: np.abs(cut(k) - a).max(2) > 40; op, te, gu = d(n + 'A'), d(n + 'U'), d(n + 'G'); lum = a @ np.array([0.2126, 0.7152, 0.0722])
for y in map(int, sys.argv[3].split(',')):
    s = ''.join('T' if te[y, x] else 'g' if gu[y, x] else ('O' if lum[y, x] < 45 else 'o') if op[y, x] else '.' for x in range(96, 272, 2))
    print(f'{n} {t} y{y:3d} {s}')
