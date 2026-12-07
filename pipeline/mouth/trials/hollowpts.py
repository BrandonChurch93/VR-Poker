#!/usr/bin/env python3
"""hollowpts.py <fitted head glb> [face shape=weight ...]: the hollow's points (_PART 5) of a fitted head: how many, their height (y, mm) and depth (z, mm) at rest
and in a face given as shapes and weights, their colour (COLOR_0, lum of the linear colour times 255), and the lip loop's own heights; for laying a shade
by height (fit_mouth.py's hollowShade) on what a reader sees through the opening."""
import sys, numpy as np
sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/mouth')
import glbio
g, b = glbio.load(sys.argv[1]); d = glbio.read_draw(g, b, 'head'); A = d['attrs']; P = A['POSITION'].astype(float); part = np.round(A['_PART'][:, 0]).astype(int)
w = dict((s.split('=')[0], float(s.split('=')[1])) for s in sys.argv[2:]); Q = P.copy()
for n, v in w.items(): Q += v * d['targets'][d['names'].index(n)]
C = A['COLOR_0'][:, :3].astype(float); lum = C @ np.array([.2126, .7152, .0722])
h = part == 5; print('HOLLOWPTS points of part 5:', int(h.sum()), '; colour attribute max', float(C.max()))
o = np.argsort(-P[h, 1]); idx = np.nonzero(h)[0][o]
print('rest y mm, rest z mm, face y mm, face z mm, x mm, lum x255 (top first):')
for i in idx: print('  %7.1f %7.1f %7.1f %7.1f %7.1f %6.1f' % (P[i, 1] * 1000, P[i, 2] * 1000, Q[i, 1] * 1000, Q[i, 2] * 1000, P[i, 0] * 1000, lum[i] * 255))
