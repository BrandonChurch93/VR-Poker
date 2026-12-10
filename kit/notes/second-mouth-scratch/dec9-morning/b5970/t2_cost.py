#!/usr/bin/env python3
"""SCRATCH t2_cost.py <label:turnFrom:turnTo:mm> ...: B5970 (4), the cost of a wallsIn entry on film in the shut and in the shapes, by files, before any draw.
My base's film 1b847a62 with the hollow's ring-1 rows between the two turns moved mm toward the hollow's middle at rest (negative: away), as
t2_filmsim.py does. By the far eye of tick 100, every px middle of the window (t2_wallsim.WIN), the near class (piece before the skin's front,
the skin under 50 mm behind): at rest, in each of the head's shapes alone at 1, in the poses of ticks 71 and 100. Nothing is written."""
import sys, json, numpy as np
sys.path.insert(0, '/tmp/l11'); import t2_wallsim as S
glb = '/tmp/s113/base.film.glb'; P, T, N, I, part = S.draw(glb, 'head'); partf = part.reshape(-1).astype(np.float32); tu = S.draw(glb, 'teeth_upper'); tl = S.draw(glb, 'teeth_lower')
z = np.load(S.TOOL + '/built/piece.film.npz', allow_pickle=True); pp = z['part']; i5 = np.nonzero(pp == 5)[0]; p5 = np.nonzero(partf.round().astype(int) == 5)[0]; own = p5[:len(i5)]; ring = z['ring'][i5]; turn = z['turn'][i5]; mid = P[own].mean(0)
import os
if os.environ.get('WIN'): S.WIN = tuple(int(x) for x in os.environ['WIN'].split(','))
print('window %s' % (S.WIN,))
J, s, R, t, w100, _, _ = S.solve(100); w71 = S.solve(71)[4]
poses = [('at rest', {})] + [(n, {n: 1.0}) for n in N] + [('tick 71\'s pose', w71), ('tick 100\'s pose', w100)]
def near(X, w, tag):
    meshes = [{'name': 'head', 'world': S.b64(S.posed(X, T, N, s, R, t, w).astype(np.float32)), 'index': S.b64(I), 'part': S.b64(partf)}] + [{'name': n, 'world': S.b64(S.posed(d[0], d[1], d[2], s, R, t, w).astype(np.float32)), 'index': S.b64(d[3]), 'part': None} for n, d in (('teeth_upper', tu), ('teeth_lower', tl))]
    o = S.read(J, meshes, tag); return len([p for p in o['at'] if p['mm'] < S.FAR])
tag = 'cost.%s' % sys.argv[1].split(':')[0]; base = [near(P, w, tag) for _, w in poses]
print('base (as it lies): at rest %d px; tick 71\'s pose %d; tick 100\'s pose %d; sum over %d poses %d' % (base[0], base[-2], base[-1], len(poses), sum(base)), flush=True)
for spec in sys.argv[1:]:
    label, a, b, mm = spec.split(':'); a, b, mm = float(a), float(b), float(mm); Q = P.copy(); sel = own[(ring == 1) & (turn >= a - 1e-6) & (turn <= b + 1e-6)]
    for r in sel: d = mid - Q[r]; Q[r] = Q[r] + d / np.linalg.norm(d) * mm * 0.001
    c = [near(Q, w, tag) for _, w in poses]; more = [(poses[i][0], base[i], c[i]) for i in range(len(poses)) if c[i] > base[i]]; more.sort(key=lambda m: m[1] - m[2])
    print('%s (ring 1, turns %g to %g, %+.1f mm, rows %s): at rest %d px; tick 71\'s pose %d; tick 100\'s pose %d; sum over %d poses %d; poses with more px than the base %d, fewer %d; the most more: %s' % (label, a, b, mm, sel.tolist(), c[0], c[-2], c[-1], len(poses), sum(c), len(more), sum(1 for i in range(len(poses)) if c[i] < base[i]), ', '.join('%s %d to %d' % m for m in more[:4])), flush=True)
