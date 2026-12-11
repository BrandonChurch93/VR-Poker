#!/usr/bin/env python3
"""SCRATCH t2_dots11.py <same argv as t2_dots10.py>. Line 4: the head's named triangles at rest in the head file. Words: b6018/dots10.words.txt (ADDED). No bar. Nothing is written."""
import sys, io, contextlib, numpy as np
src = open('/tmp/l30/t2_dots5.py').read(); src = src[src.index('import sys, io, json'):src.index("names = {2: 'skin'")]
ns = {'__name__': 'dots11'}; buf = io.StringIO()
with contextlib.redirect_stdout(buf): exec(compile(src, 't2_dots5.py', 'exec'), ns)
P0, T, FAR, part = (ns[k] for k in ('P0', 'T', 'FAR', 'part'))
ext = P0.max(0) - P0.min(0); print('head file at rest: extent %.4f %.4f %.4f in the file\'s unit; points %d, triangles %d' % (*ext, len(P0), len(T)))
for tick in (40, 125):
    M = FAR[tick]['M']; print('tick %d: the head\'s world matrix scales a file unit by %.5f %.5f %.5f' % (tick, *[np.linalg.norm(M[:3, i]) for i in range(3)]))
u = 1000.0 if ext.max() < 5 else 1.0
print('unit taken: 1 file unit = %g mm' % u)
for k in (11810, 11812, 11739, 11590, 11837, 11838):
    W3 = P0[T[k]] * u; s = sorted(np.linalg.norm(W3[i] - W3[(i + 1) % 3]) for i in range(3)); a = np.linalg.norm(np.cross(W3[1] - W3[0], W3[2] - W3[0])) / 2
    print('head triangle %d (part %s): at rest sides %.2f %.2f %.2f head-file mm, least height %.2f mm' % (k, ' '.join(str(int(part[q])) for q in T[k]), *s, 2 * a / s[2]))
