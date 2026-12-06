#!/usr/bin/env python3
# Counts the pixels that differ between two pictures of the same size. A bench tool; no part of `npm test`.
#   python3 pipeline/look/bench/shop_tools/pairdiff.py <picture a> <picture b> [more pairs: a b ...]
# Prints one JSON object, a key a pair (the second picture's folder and name). A pixel's step is the largest
# difference among its red, green, blue and alpha, of 255. "over0" is every pixel that differs at all.
# With --halves first, the left and the right half of each pair are counted apart too (a picture of two eyes).
import sys, json
from PIL import Image
import numpy as np
out = {}
args = sys.argv[1:]
halves = bool(args) and args[0] == '--halves'
if halves:
    args = args[1:]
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
    if halves:
        w = a.shape[1] // 2
        for name, part in (('leftHalf', m[:, :w]), ('rightHalf', m[:, w:])):
            r[name] = {'pixels': int(part.size), 'over0': int((part > 0).sum()), 'largestStep': int(part.max())}
    out['/'.join(B.split('/')[-2:])] = r
print(json.dumps(out, indent=1))
