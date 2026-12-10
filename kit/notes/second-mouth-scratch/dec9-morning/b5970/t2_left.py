#!/usr/bin/env python3
"""SCRATCH t2_left.py: B5970, a read by files alone, no build, no draw. My base's film 1b847a62: the band's triangles at his LEFT corner that
hold the near-class px of the kept far frames (22328, 22329, 22330, 22332, 22205): their points, whether each point is a loop copy or a
ring-1 row, the triangle's height and longest edge at rest and in the poses of ticks 71 and 100, whether it faces the far eye, and how far
each loop copy stands from its skin point at rest and in the pose. Nothing is written."""
import sys, numpy as np
sys.path.insert(0, '/tmp/l11'); import t2_wallsim as S
glb = '/tmp/s113/base.film.glb'; P, T, N, I, part = S.draw(glb, 'head'); pi = part.reshape(-1).round().astype(int)
z = np.load(S.TOOL + '/built/piece.film.npz', allow_pickle=True); n5 = int((z['part'] == 5).sum()); p5 = np.nonzero(pi == 5)[0]; own = p5[:n5]; cp = p5[n5:]; skin = np.nonzero(pi == 0)[0]
i5 = np.nonzero(z['part'] == 5)[0]; ring = dict(zip(own.tolist(), z['ring'][i5].tolist())); turn = dict(zip(own.tolist(), z['turn'][i5].tolist()))
nearS = {int(c): int(skin[np.linalg.norm(P[skin] - P[c], axis=1).argmin()]) for c in cp}; cpn = {int(c): k for k, c in enumerate(cp)}
def what(r): return 'copy %d' % cpn[r] if r in cpn else 'row %d ring %d turn %.3f' % (r, ring[r], turn[r])
def geo(X, tri):
    v = X[I[tri]]; e = [np.linalg.norm(v[a] - v[b]) for a, b in ((0, 1), (1, 2), (2, 0))]; ar = np.linalg.norm(np.cross(v[1] - v[0], v[2] - v[0])) / 2; return max(e) * 1000, 2 * ar / max(e) * 1000
poses = [('at rest', {}, None)]
for tk in (71, 100):
    J, s, R, t, w, _, _ = S.solve(tk); poses.append(('tick %d' % tk, w, (s, R, t, np.array(J['eye'], float))))
for tri in (22328, 22329, 22330, 22332, 22205):
    print('triangle %d: %s' % (tri, '; '.join(what(int(r)) for r in I[tri])))
    for name, w, cam in poses:
        X = P + sum(w.get(n, 0.0) * tk for n, tk in zip(N, T)); le, h = geo(X, tri); face = ''
        if cam:
            s, R, t, eye = cam; Xw = S.posed(P, T, N, s, R, t, w); v = Xw[I[tri]]; nrm = np.cross(v[1] - v[0], v[2] - v[0]); face = '; faces the far eye: %s' % ('yes' if (nrm * (eye - v.mean(0))).sum() > 0 else 'no')
        offs = ', '.join('copy %d %.2f mm from its skin point' % (cpn[int(r)], np.linalg.norm(X[r] - X[nearS[int(r)]]) * 1000) for r in I[tri] if int(r) in cpn)
        print('   %s: longest edge %.2f mm, height %.3f mm%s; %s' % (name, le, h, face, offs))
for name, w, cam in poses:
    X = P + sum(w.get(n, 0.0) * tk for n, tk in zip(N, T)); print('%s: copies 36 to 40 apart, each from the next: %s mm' % (name, ', '.join('%.2f' % (np.linalg.norm(X[cp[k]] - X[cp[k + 1]]) * 1000) for k in range(36, 40))))
