#!/usr/bin/env python3
# Counts the pixels that differ between two pictures of the same size. A bench tool; no part of `npm test`.
#   python3 pipeline/look/bench/shop_tools/pairdiff.py <picture a> <picture b> [more pairs: a b ...]
# Prints one JSON object, a key a pair (the second picture's folder and name). A pixel's step is the largest
# difference among its red, green, blue and alpha, of 255. "over0" is every pixel that differs at all.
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
    r = {'a': A, 'b': B, 'size': [a.shape[1], a.shape[0]], 'pixels': int(a.shape[0] * a.shape[1]), 'over0': n, 'over8': int((m > 8).sum()), 'over32': int((m > 32).sum()), 'largestStep': int(m.max())}
    if n:
        ys, xs = np.nonzero(m)
        r['box'] = [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]
        r['meanStepWhereDiffer'] = round(float(m[m > 0].mean()), 2)
    out['/'.join(B.split('/')[-2:])] = r
print(json.dumps(out, indent=1))
