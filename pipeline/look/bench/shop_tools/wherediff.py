#!/usr/bin/env python3
# WHERE two pictures of the same size differ, as a picture. A bench tool; no part of `npm test`.
#   python3 pipeline/look/bench/shop_tools/wherediff.py <picture a> <picture b> <out.png> [--margin 12]
# Writes one PNG with three panels side by side and no text: the part of picture a that holds every pixel that
# differs (the box of them and a margin), the same part of picture b, and the same part with a pixel white where
# the two differ and black where they are the same; each enlarged by whole pixels (nearest, no smoothing) as far
# as 1280 across allows. Beside it `<out.png>.record.json`: the two pictures, their sha256, the commits their own
# records name, the box, the scale, and every pixel that differs (x, y, its colour in a, its colour in b).
# Exits 3 and writes nothing when no pixel differs.
import sys, json, hashlib, os
from PIL import Image
import numpy as np

args = sys.argv[1:]
margin = 12
if '--margin' in args:
    i = args.index('--margin')
    margin = int(args[i + 1])
    del args[i:i + 2]
if len(args) != 3:
    print('wherediff.py: <picture a> <picture b> <out.png> [--margin 12]', file=sys.stderr)
    sys.exit(2)
A, B, OUT = args
ia = Image.open(A).convert('RGB')
ib = Image.open(B).convert('RGB')
a = np.asarray(ia).astype(int)
b = np.asarray(ib).astype(int)
assert a.shape == b.shape, (a.shape, b.shape)
m = np.abs(a - b).max(axis=2)
ys, xs = np.nonzero(m)
if len(xs) == 0:
    print('no pixel differs')
    sys.exit(3)
h, w = m.shape
x0, y0 = max(0, int(xs.min()) - margin), max(0, int(ys.min()) - margin)
x1, y1 = min(w, int(xs.max()) + 1 + margin), min(h, int(ys.max()) + 1 + margin)
cw, ch = x1 - x0, y1 - y0
gap = 4
scale = max(1, min(8, (1280 - 2 * gap) // (3 * cw)))
mask = Image.fromarray(np.where(m[y0:y1, x0:x1, None] > 0, 255, 0).astype('uint8').repeat(3, axis=2), 'RGB')
panels = [ia.crop((x0, y0, x1, y1)), ib.crop((x0, y0, x1, y1)), mask]
out = Image.new('RGB', (3 * cw * scale + 2 * gap, ch * scale), (40, 40, 40))
for i, p in enumerate(panels):
    out.paste(p.resize((cw * scale, ch * scale), Image.NEAREST), (i * (cw * scale + gap), 0))
out.save(OUT)
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
def commit_of(p):
    r = p + '.record.json'
    try:
        return json.load(open(r)).get('commit')
    except Exception:
        return None
record = {
    'what': 'where two pictures differ: the part of a, the same part of b, and white where they differ; no text in it',
    'a': {'file': '/'.join(A.split('/')[-3:]), 'sha256': sha(A), 'commit': commit_of(A)},
    'b': {'file': '/'.join(B.split('/')[-3:]), 'sha256': sha(B), 'commit': commit_of(B)},
    'size': [w, h], 'pixels': int(w * h), 'differ': int(len(xs)), 'largestStep': int(m.max()),
    'box': [x0, y0, x1 - 1, y1 - 1], 'margin': margin, 'scale': scale, 'panels': ['a', 'b', 'white where they differ'],
    'each': [{'x': int(x), 'y': int(y), 'a': [int(v) for v in a[y, x]], 'b': [int(v) for v in b[y, x]], 'step': int(m[y, x])} for y, x in zip(ys, xs)],
}
json.dump(record, open(OUT + '.record.json', 'w'), indent=1)
open(OUT + '.record.json', 'a').write('\n')
print(f"{OUT}: {len(xs)} pixels differ, largest step {int(m.max())}, box {record['box']}, scale {scale}")
