#!/usr/bin/env python3
"""line10_seat_faces.py <tier> <line10_rim_sum.py> <line10_rims.py> <weights.jsonl of a draw> -- run in the head's tree. A READ BY
FILES ALONE; no make, no draw, no file written, NO BAR. Line 10's helper (tests/faces.head.vince.test.ts,
openingNearHisLeftCorner) from the SEAT (the test's ACROSS and UP, read from the test's own lines by words) and from the front,
on two faces: the row's own (LAUGH_AT_JAW_050) and the page's own laugh at its peak as read back from the page in the named
weights.jsonl (C6.21). The picture is line10_rim_sum.py's (carried by running it), given the points in the view's own axes.
The first lines printed are the row's face, to be laid beside the row's own print before any other number is read."""
import sys, io, json, re, contextlib
sys.dont_write_bytecode = True
import numpy as np
tier = sys.argv[1]; ns = {'__name__': 'carried'}; old = sys.argv; sys.argv = ['x', tier, old[3]]
with contextlib.redirect_stdout(io.StringIO()) as o: exec(compile(open(old[2]).read(), old[2], 'exec'), ns)
sys.argv = old; print(o.getvalue().splitlines()[0])
P0, D, LAUGH, CELL, names, picture = (ns[k] for k in 'P0 D LAUGH CELL names picture'.split())
src = open('tests/faces.head.vince.test.ts').read(); vec = lambda nm: np.array([float(v) for v in re.search(r'const %s = \[([^\]]+)\];' % nm, src).group(1).split(',')])
A, U = vec('ACROSS'), vec('UP'); views = {'front': (np.array([1.0, 0, 0]), np.array([0, 1.0, 0])), 'seat': (A, U)}
print('  ACROSS %s, UP %s (the test\'s own lines)' % (A.tolist(), U.tolist()))
def pose(face):
    P = P0.copy()
    for k in names:
        w = face.get(k, 0)
        if w: P = (P + D[k] * np.float32(w)).astype(np.float32)
    return P.astype(np.float64)
def read(face, view):
    a, u = views[view]; d = np.cross(a, u); P = pose(face); pic = picture(np.stack([P @ a, P @ u, P @ d], 1)); wide = pic['right'] - pic['left']
    at = lambda s: round(pic['patch'][:, int(pic['right'] - s * wide) - 1].sum() / wide * 1000) / 1000
    return 'wide %.1f mm: %.3f at 0.04, %.3f at 0.076, %.3f at 0.15, %.3f at the middle' % (wide * CELL * 1000, at(0.04), at(0.076), at(0.15), at(0.5))
rows = [json.loads(l) for l in open(old[4])]; lg = [r for r in rows if r.get('lineId') == 'C6.21'][0]
page = {k: v for k, v in lg['shapes'].items() if k in names and k.startswith(('jaw', 'mouth', 'cheek', 'nose'))}
for nm, face in (('THE ROW\'S FACE (LAUGH_AT_JAW_050)', LAUGH), ('THE PAGE\'S OWN PEAK (C6.21, tick %d: %s)' % (lg['tick'] - lg['lineSince'], ', '.join('%s %.4g' % kv for kv in page.items())), page)):
    for view in ('front', 'seat'): print('  %s, from the %s: %s' % (nm, view, read(face, view)))
