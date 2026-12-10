#!/usr/bin/env python3
"""SCRATCH t2_shapes.py <mm>: B5965 (4), what the change costs in the corner's shut and in the head's shapes, by files. Base rough 695d329a
at rest and with each of its 57 shapes alone at 1, seen from the far frame's eye (the head's turn and place of tick 100), every px middle
of the window: the near class with the row as it lies (mm 0) and with the hollow's ring-1 row at turns 0.49 to 0.51 moved <mm> (negative: away
from the hollow's middle). Printed: the poses where the two counts differ, and the px with no skin's back between (the piece outside the skin)."""
import sys, os, re, json, subprocess, numpy as np
sys.path.insert(0, '/tmp/l11'); import t2_wallsim as S
mm = float(sys.argv[1]); glb = '/tmp/s113/base.rough.glb'; P, T, N, I, part = S.draw(glb, 'head'); part = part.reshape(-1).astype(np.float32); tu = S.draw(glb, 'teeth_upper'); tl = S.draw(glb, 'teeth_lower')
z = np.load(S.TOOL + '/built/piece.rough.npz', allow_pickle=True); pp = z['part']; i5 = np.nonzero(pp == 5)[0]; p5 = np.nonzero(part.round().astype(int) == 5)[0]; own = p5[:len(i5)]
sel = own[(z['ring'][i5] == 1) & (z['turn'][i5] >= 0.49 - 1e-6) & (z['turn'][i5] <= 0.51 + 1e-6)]; J, s, R, t, w100, _, _ = S.solve(100)
Q = P.copy(); mid = P[own].mean(0)
for r in sel: d = mid - Q[r]; Q[r] = Q[r] + d / np.linalg.norm(d) * mm * 0.001
print('row %s at rest (mm): as it lies %s; moved %+.1f mm: %s' % (sel.tolist(), np.round(P[sel[0]] * 1000, 2).tolist(), mm, np.round(Q[sel[0]] * 1000, 2).tolist()))
def count(X, w, tag):
    meshes = [{'name': 'head', 'world': S.b64(S.posed(X, T, N, s, R, t, w).astype(np.float32)), 'index': S.b64(I), 'part': S.b64(part)}] + [{'name': n, 'world': S.b64(S.posed(d[0], d[1], d[2], s, R, t, w).astype(np.float32)), 'index': S.b64(d[3]), 'part': None} for n, d in (('teeth_upper', tu), ('teeth_lower', tl))]
    o = S.read(J, meshes, tag); near = [p for p in o['at'] if p['mm'] < S.FAR]; out = [p for p in near if not p['back']]; by = {}
    for p in near: by[p['triangle']] = by.get(p['triangle'], 0) + 1
    return len(near), len(out), by
tot = [0, 0, 0, 0]; worse = 0; same = 0
for name, w in [('at rest', {})] + [(n, {n: 1.0}) for n in N] + [('tick 100\'s own pose', w100)]:
    a = count(P, w, 'sh.a'); b = count(Q, w, 'sh.b'); tot[0] += a[0]; tot[1] += a[1]; tot[2] += b[0]; tot[3] += b[1]
    if a[:2] == b[:2] and a[2] == b[2]: same += 1; continue
    if b[0] > a[0] or b[1] > a[1]: worse += 1
    print('%s: as it lies near %d px (outside the skin %d); moved near %d px (outside %d); triangles as it lies %s; moved %s' % (name, a[0], a[1], b[0], b[1], json.dumps(a[2], sort_keys=True), json.dumps(b[2], sort_keys=True)))
print('in all, %d poses: the same in %d; more px moved than as it lies in %d; sums near %d (outside %d) as it lies, %d (outside %d) moved' % (len(N) + 2, same, worse, tot[0], tot[1], tot[2], tot[3]))
