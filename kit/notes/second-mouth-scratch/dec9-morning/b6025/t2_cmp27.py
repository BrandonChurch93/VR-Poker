#!/usr/bin/env python3
"""SCRATCH t2_cmp27.py: the old base's rough against wr2's rough, as t2_dots5.py's own head loads them: points at rest (P0), triangles (T), the part's number, the pose's step (dP). A print; nothing written."""
import sys, io, contextlib, numpy as np
src = open('/tmp/l30/t2_dots5.py').read(); src = src[src.index('import sys, io, json'):src.index("names = {2: 'skin'")]
def load(glb):
    sys.argv = ['t2_dots5.py', '/tmp/t2d/gl', glb, '/tmp/s113/base.rough.glb', '/tmp/l17/far_keep', '/tmp/l25/farlog.wr2.out', '/tmp/l25/dots2.out']
    ns = {'__name__': 'cmp27'}
    with contextlib.redirect_stdout(io.StringIO()): exec(compile(src, 't2_dots5.py', 'exec'), ns)
    return np.asarray(ns['P0'], float), np.asarray(ns['T']), np.asarray(ns['part']).astype(int), np.asarray(ns['dP'], float)
a, b = load('/tmp/s113/base.rough.glb'), load('/tmp/l18/wr2.rough.glb')
print('points %d and %d; triangles %d and %d' % (len(a[0]), len(b[0]), len(a[1]), len(b[1])))
if a[0].shape == b[0].shape:
    d = np.linalg.norm(a[0] - b[0], axis=1); dd = np.linalg.norm(a[3] - b[3], axis=1); m = d > 1e-9; md = dd > 1e-9
    print('points that differ at rest: %d (largest %.4f in the file\'s own unit); in the pose\'s step: %d (largest %.4f)' % (m.sum(), d.max(), md.sum(), dd.max()))
    for nm, mm in (('at rest', m), ('in the step', md)):
        if mm.any(): print('  %s, by the part\'s number: %s; rows %d to %d' % (nm, ', '.join('part %d: %d' % (k, int((a[2][mm] == k).sum())) for k in sorted(set(a[2][mm].tolist()))), np.flatnonzero(mm).min(), np.flatnonzero(mm).max()))
    print('the parts\' numbers the same: %s; triangles the same: %s' % ((a[2] == b[2]).all(), a[1].shape == b[1].shape and bool((a[1] == b[1]).all())))
