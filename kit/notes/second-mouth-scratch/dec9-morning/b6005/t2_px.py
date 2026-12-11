#!/usr/bin/env python3
"""SCRATCH t2_px.py <glbio dir> <base head glb> <trial head glb> <record.json> <base still> <trial still> <tier> <piece npz> <x,y> [<x,y> ...]
A read by files, no bar: for each named px of a still, at 64 places (8 x 8, each at its cell's middle), which triangle of the head draw is nearest and
faces the eye, in the base's file and in the trial's, with the px's colour on each still. The laying and the words for a triangle are t2_pit.py's as
it lies (its lines down to where it reads its two files are run here; nothing of it is changed). The teeth's draws are not laid."""
import sys, numpy as np
from PIL import Image
pxs = [tuple(int(v) for v in a.split(',')) for a in sys.argv[9:]]; sys.argv = sys.argv[:9]
src = open('/tmp/l19/t2_pit.py').read(); cut = src.index('F = [File(sys.argv[2])'); ns = {'__name__': 'px'}; exec(compile(src[:cut], 't2_pit.py', 'exec'), ns)
File, nearest = ns['File'], ns['nearest']; b0, b1 = File(sys.argv[2]), File(sys.argv[3]); im = [np.asarray(Image.open(p).convert('RGB')) for p in sys.argv[5:7]]
for x, y in pxs:
    print('px %d,%d: base still %s, trial still %s' % (x, y, tuple(int(v) for v in im[0][y, x]), tuple(int(v) for v in im[1][y, x])))
    for nm, f in (('base', b0), ('trial', b1)):
        o = nearest(f.S, f.T, f.allk, (x, y, x, y), f.sign, 8)[0]; u, n = np.unique(o[1], return_counts=True); skin = sum(int(c) for t, c in zip(u, n) if t >= 0 and (f.part[f.T[t]] == 0).all())
        print('   %s: of 64 places: skin %d, piece or mixed %d, no triangle %d; %s' % (nm, skin, 64 - skin - int(n[u < 0].sum()), int(n[u < 0].sum()), '; '.join('triangle %d (%s, points %s): %d' % (t, f.what(int(t)), f.T[t].tolist() if t >= 0 else [], c) for t, c in sorted(zip(u.tolist(), n.tolist()), key=lambda v: -v[1]))))
