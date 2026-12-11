#!/usr/bin/env python3
"""SCRATCH t2_dots12.py <same argv as t2_dots10.py>. Line 4: which named triangles are the band (fit_mouth.py) and which the piece's (make_piece.py). Words: b6018/dots10.words.txt (second ADDED). No bar. Nothing is written."""
import sys, io, contextlib, numpy as np
src = open('/tmp/l30/t2_dots5.py').read(); src = src[src.index('import sys, io, json'):src.index("names = {2: 'skin'")]
ns = {'__name__': 'dots12'}; buf = io.StringIO()
with contextlib.redirect_stdout(buf): exec(compile(src, 't2_dots5.py', 'exec'), ns)
P0, T, part = (ns[k] for k in ('P0', 'T', 'part'))
part = np.asarray(part).astype(int); skin = np.where(part == 0)[0]; p5 = np.where(part == 5)[0]
d = np.array([np.linalg.norm(P0[skin] - P0[q], axis=1).min() for q in p5]) * 1000
copy = set(int(q) for q in p5[d == 0.0]); print('part 5: %d points, %d lie on a skin point (0 mm), numbers %d to %d; the rest stand %.2f mm or more from any skin point' % (len(p5), len(copy), min(copy), max(copy), d[d > 0].min()))
t5 = np.where((part[T] == 5).all(1))[0]; nb = np.array([sum(int(q) in copy for q in T[k]) for k in t5]); band = t5[nb > 0]
print('part 5: %d triangles, numbers %d to %d; BAND (one or two loop copies) %d, numbers %d to %d, unbroken %s; three copies %d; PIECE (no copy) %d, numbers %d to %d' % (len(t5), t5.min(), t5.max(), len(band), band.min(), band.max(), bool(band.max() - band.min() + 1 == len(band)), int((nb == 3).sum()), int((nb == 0).sum()), t5[nb == 0].min(), t5[nb == 0].max()))
for k in (11810, 11812, 11739, 11837, 11838):
    c = [int(q) in copy for q in T[k]]; print('head triangle %d: points %s, loop copies among them %d: %s' % (k, ' '.join(str(int(q)) for q in T[k]), sum(c), 'BAND, fit_mouth.py' if 0 < sum(c) < 3 else ('PIECE, make_piece.py' if sum(c) == 0 else 'three copies')))
print('head triangle 11590: part 4 4 4, the gums: PIECE, make_piece.py (part 4 runs 11449 to 11600, before the band)')
