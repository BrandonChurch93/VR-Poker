# counts the pixels that differ between two pictures of the same size
#   python3 pairdiff.py <picture a> <picture b> [more pairs: a b ...]   (prints one JSON object, a key a pair)
import sys, json
from PIL import Image
import numpy as np
out = {}
args = sys.argv[1:]
for i in range(0, len(args) - 1, 2):
    A, B = args[i], args[i + 1]
    a = np.asarray(Image.open(A).convert('RGBA')).astype(int)
    b = np.asarray(Image.open(B).convert('RGBA')).astype(int)
    assert a.shape == b.shape, (a.shape, b.shape)
    m = np.abs(a - b).max(axis=2)
    n = int((m > 0).sum())
    r = {'a': A, 'b': B, 'size': [a.shape[1], a.shape[0]], 'pixels': int(a.shape[0] * a.shape[1]), 'differ': n, 'largestStep': int(m.max())}
    if n:
        ys, xs = np.nonzero(m)
        r['box'] = [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]
        r['over1'] = int((m > 1).sum()); r['over4'] = int((m > 4).sum()); r['over16'] = int((m > 16).sum())
        r['meanStepWhereDiffer'] = round(float(m[m > 0].mean()), 2)
    out[B.split('/')[-1]] = r
print(json.dumps(out, indent=1))
