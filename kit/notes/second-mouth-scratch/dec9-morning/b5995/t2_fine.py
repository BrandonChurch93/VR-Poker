#!/usr/bin/env python3
"""SCRATCH t2_fine.py <the same arguments as t2_far.py>   (B5995 (4b), a closer read before the ONE make of (4c); rules nothing)
By files and kept records alone: no build, no draw, nothing written. It runs t2_far.py's own code from beside this file (its checks print
again) with no point named, then lays point 6714 alone along lines near "to his right" in finer steps, to choose the one move with its
numbers known before the bars are pushed.
Per move, one line:
 far: of the row's own class px, how many my rule still finds at ticks 71 and 100 (bar (a) of the rough part wants no more than 1 and 0; the
      row's own draw is what counts, this is a reckoning); the class px in the box at ticks 40, 71, 100, 125; new class px against the base.
 near, each of the four kept eyes, a box of 32 px each way about the point, 64 places a px (8 x 8):
      T = px touched where skin is nearest on the base and a triangle of the moved point is nearest after (places in brackets);
      B = px touched where a triangle that is not skin is nearest on the base and skin is nearest after (px that go back to the skin);
      A = px touched where skin is nearest on the base and anything that is not skin is nearest after (T is among them).
 "<- for the make": own px left no more than 1 and 0, no new class px, and T, A = 0 at every near eye.
The lines: (x, y, z) in the head's own axes, x to his left, y up, z to his front; each made one mm long before it is laid."""
import sys, os, io, contextlib, numpy as np
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 't2_far.py')).read().replace("points = [int(v) for v in sys.argv[5].split(',')]", "points = []")
ns = {'__name__': 'far'}; buf = io.StringIO()
with contextlib.redirect_stdout(buf): exec(compile(src, 't2_far.py', 'exec'), ns)
print('\n'.join(l for l in buf.getvalue().splitlines() if l.startswith('far tick')))
FAR, NEAR, T, kind, nearest, farclass, farbox = (ns[k] for k in ('FAR', 'NEAR', 'T', 'kind', 'nearest', 'farclass', 'farbox'))
p = 6714; G = 8; own = (T == p).any(1); allk = np.zeros(len(T), int); skin = kind == 2
def px_of(m): return int(m.reshape(m.shape[0] // G, G, m.shape[1] // G, G).any(axis=(1, 3)).sum())
def lay(N, Wd, box): return nearest(N['px'](Wd), T, allk, box, N['sign'], G)[0][1]
fb = {t: farbox(FAR[t], p) for t in FAR}; f0 = {t: farclass(FAR[t], FAR[t]['W'], fb[t]) for t in FAR}; nb = []
for N in NEAR:
    c = N['px'](N['W'][p:p + 1])[0]; box = (int(c[0]) - 32, int(c[1]) - 32, int(c[0]) + 32, int(c[1]) + 32); nb.append((box, lay(N, N['W'], box)))
print('point %d; the base: class px in the box at ticks 40, 71, 100, 125: %s; the row\'s own: %d and %d' % (p, ', '.join(str(len(f0[t])) for t in FAR), len(FAR[71]['rows']), len(FAR[100]['rows'])))
lines = [('to his right', (-1, 0, 0)), ('right, a tenth back', (-1, 0, -.1)), ('right, a fifth back', (-1, 0, -.2)), ('right, three tenths back', (-1, 0, -.3)), ('right, half back', (-1, 0, -.5)),
         ('right, a tenth front', (-1, 0, .1)), ('right, 0.15 up', (-1, .15, 0)), ('right, 0.15 down', (-1, -.15, 0)), ('right, 0.15 down, a fifth back', (-1, -.15, -.2))]
pick = []
for dn, dv in lines:
    dv = np.array(dv, float); dv /= np.linalg.norm(dv); print('== %s (%.3f %.3f %.3f)' % (dn, *dv))
    for mm in (3.0, 3.25, 3.5, 3.75, 4.0, 4.5, 5.0, 6.0):
        fc = {}
        for t, F in FAR.items():
            Wd = F['W'].copy(); Wd[p] += F['M'] @ (dv * mm / 1000); fc[t] = farclass(F, Wd, fb[t])
        left = [len(set(FAR[t]['rows']) & fc[t]) for t in (71, 100)]; new = [len(fc[t] - f0[t]) for t in FAR]; nr = []; bad = 0
        for N, (box, o0) in zip(NEAR, nb):
            Wd = N['W'].copy(); Wd[p] += N['M'] @ (dv * mm / 1000); o1 = lay(N, Wd, box)
            s0 = (o0 >= 0) & skin[np.clip(o0, 0, None)]; s1 = (o1 >= 0) & skin[np.clip(o1, 0, None)]
            t_ = s0 & (o1 >= 0) & own[np.clip(o1, 0, None)]; b_ = (o0 >= 0) & ~s0 & s1; a_ = s0 & (o1 >= 0) & ~s1
            nr.append('T %d (%d) B %d A %d' % (px_of(t_), int(t_.sum()), px_of(b_), px_of(a_))); bad += int(t_.sum()) + int(a_.sum())
        ok = left[0] <= 1 and left[1] == 0 and not any(new) and bad == 0
        if ok: pick.append('%s %.2f mm' % (dn, mm))
        print('   %.2f mm: own left %d, %d; box %d %d %d %d; new %d %d %d %d; near: %s%s' % (mm, *left, *(len(fc[t]) for t in FAR), *new, ' | '.join(nr), '  <- for the make' if ok else ''))
print('FOR THE MAKE (%d): %s' % (len(pick), '; '.join(pick) or 'none'))
print('the near eyes, in their order:', '; '.join(N['name'] for N in NEAR))
