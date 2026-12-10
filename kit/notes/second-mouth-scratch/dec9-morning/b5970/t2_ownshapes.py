#!/usr/bin/env python3
"""SCRATCH t2_ownshapes.py: B5970 (3), by files: do the shapes that differ between the two fitted film files differ already in the head's
own film files (base's ecafd11e of 708fd212, tip's 657a61c8 of 9deed3b5)? The two own files hold 15756 and 15723 points, so rows are
matched by place at rest (0.001 mm); where several rows share a place, a tip row is held against the nearest of the base's rows there. Printed per shape: matched places whose move differs, the largest difference in mm, and where."""
import sys, numpy as np
sys.path.insert(0, '/tmp/t2d/gl'); import glbio
a = glbio.read_draw(*glbio.load('/tmp/pit/in/donnie-head.film.glb'), 'head'); b = glbio.read_draw(*glbio.load('/tmp/l12/tipin.film.glb'), 'head')
PA, PB = a['attrs']['POSITION'].astype(float) * 1000, b['attrs']['POSITION'].astype(float) * 1000; key = lambda P: [tuple(r) for r in np.round(P * 1000).astype(np.int64)]
ka, kb = key(PA), key(PB); ia = {}; 
for i, k in enumerate(ka): ia.setdefault(k, []).append(i)
rows_b = [j for j, k in enumerate(kb) if k in ia]
print('the head\'s own film files: base %d points, tip %d; places at rest: %d distinct in the base, %d in the tip, %d in both; tip rows with no place in the base %d; base places with no row in the tip %d' % (len(PA), len(PB), len(set(ka)), len(set(kb)), len(set(ka) & set(kb)), sum(1 for k in kb if k not in ia), len(set(ka) - set(kb))))
na, nb = list(a['names']), list(b['names']); print('shape names: %d and %d, %s' % (len(na), len(nb), 'the same' if na == nb else 'differ: base alone %s; tip alone %s' % (sorted(set(na) - set(nb)), sorted(set(nb) - set(na)))))
out = []
for n in na:
    if n not in nb: continue
    ta, tb = a['targets'][na.index(n)].astype(float) * 1000, b['targets'][nb.index(n)].astype(float) * 1000
    d = np.array([min(np.linalg.norm(ta[i] - tb[j]) for i in ia[kb[j]]) for j in rows_b]); k = int(d.argmax())
    if d.max() > 1e-4: out.append((float(d.max()), n, int((d > 1e-4).sum()), np.round(PB[rows_b[k]], 1).tolist()))
print('shapes whose moves differ at matched places: %d of %d' % (len(out), len(na)))
for mx, n, c, where in sorted(out, reverse=True): print('   %s: %d places, the largest %.3f mm at %s' % (n, c, mx, where))
