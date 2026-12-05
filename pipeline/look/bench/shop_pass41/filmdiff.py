# counts the pixels that differ between two folders' film pictures
#   python3 pipeline/look/bench/shop_pass41/filmdiff.py <folder a> <folder b> [out.json]
import sys, json
from PIL import Image
import numpy as np
A, B = sys.argv[1], sys.argv[2]
out = {}
for name in ['shop_card_3x_film.png', 'shop_seat_film.png']:
    a = np.asarray(Image.open(f'{A}/{name}').convert('RGBA')).astype(int)
    b = np.asarray(Image.open(f'{B}/{name}').convert('RGBA')).astype(int)
    assert a.shape == b.shape, (a.shape, b.shape)
    m = np.abs(a - b).max(axis=2)
    n = int((m > 0).sum())
    r = {'size': [a.shape[1], a.shape[0]], 'pixels': int(a.shape[0] * a.shape[1]), 'differ': n, 'largestStep': int(m.max())}
    if n:
        ys, xs = np.nonzero(m)
        r['box'] = [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]
        r['over1'] = int((m > 1).sum()); r['over4'] = int((m > 4).sum()); r['over16'] = int((m > 16).sum())
    out[name] = r
if len(sys.argv) > 3:
    json.dump(out, open(sys.argv[3], 'w'), indent=1)
print(json.dumps(out, indent=1))
