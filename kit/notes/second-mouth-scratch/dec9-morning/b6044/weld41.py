#!/usr/bin/env python3
"""SCRATCH weld41.py (B6071 (6)(b)): does the piece hang on the skin? Reads the copy in /tmp; writes nothing. Its first run was a loose line before this file was pushed (my slip)."""
import sys, numpy as np; sys.path.insert(0, '/tmp/t2d/gl'); import glbio
g, b = glbio.load('/tmp/l11/trialR.film.glb'); D = glbio.read_draw(g, b, 'head'); P = D['attrs']['POSITION'].reshape(-1, 3).astype(float); part = np.asarray(D['attrs']['_PART']).round().astype(int).reshape(-1); I = np.asarray(D['idx']).reshape(-1, 3).astype(int)
pt = part[I]; mixed = ~((pt == 0).all(1) | (pt != 0).all(1)); print('triangles with both skin and piece points:', int(mixed.sum()))
for r in [12492, 12493, 12494, 12495, 12496, 12418, 12498, 12454, 12177, 12200, 12201, 12202, 12224]:
    d = np.linalg.norm(P - P[r], axis=1); d[r] = 9; k = np.argsort(d)[:2]; tr = np.nonzero((I == r).any(1))[0]
    print(r, 'part', part[r], 'triangles', len(tr), 'the two nearest points (row, part, mm):', [(int(j), int(part[j]), round(float(d[j]) * 1000, 3)) for j in k])
