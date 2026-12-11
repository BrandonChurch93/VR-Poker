#!/usr/bin/env python3
"""SCRATCH a3.py: see a3.words.txt (B6127 (5)(a)). By files alone, c98.py's reader: the skin points (_PART 0) of the head's draw on bcbbbe7c's film and on the
tip's film, posed as the page poses them and put to page px: how many, and for the ones within 40 px of each end of the upper row's outline, how far each stands
from the nearest skin point of the other film. Reads two film files; writes nothing. No light, no draw, no bar."""
import io, contextlib, numpy as np
FILES = [("bcbbbe7c's film 1b847a62", '/tmp/s113/base.film.glb'), ("the tip's film db9ba1f1", '/tmp/s113/tip/donnie-head.film.glb')]
src = open('/tmp/l98/c98.py').read(); cut = src.index('R = [(lab, read(glb), pg, pc)')
b = 'return dict(nU=nU, skin=skin, bx=bx, sg=sg)'; assert src.count(b) == 1
src = src[:cut].replace(b, 'return dict(nU=nU, skin=skin, bx=bx, sg=sg, SH=SH, part=part, TH=TH)')
G = {}
with contextlib.redirect_stdout(io.StringIO()): exec(compile(src, 'c98.py', 'exec'), G)
R = []
for lab, glb in FILES:
    D = G['read'](glb); C = G['cols'](D, 2); S = np.asarray(D['SH'])[:, :2]; used = np.zeros(len(S), bool); used[np.unique(D['TH'])] = True
    k = (D['part'] == 0) & used; R.append((lab, S[k], C)); print('%s: %d points of the head\'s draw, %d of them skin and used by a triangle; the outline page x %d to %d.' % (lab, len(S), int(k.sum()), C[0][0], C[-1][0]))
(la, A, CA), (lb, B, CB) = R
for side, c in (("the picture's left end", CA[0]), ("the picture's right end", CA[-1])):
    cy = (c[1] + c[2]) / 2.0; out = []
    for P, Q in ((A, B), (B, A)):
        n = P[(np.abs(P[:, 0] - c[0]) <= 40) & (np.abs(P[:, 1] - cy) <= 40)]
        d = np.sqrt(((n[:, None, :] - Q[None, :, :]) ** 2).sum(2)).min(1) if len(n) else np.zeros(0)
        out.append((len(n), float(np.median(d)) if len(d) else -1, float(d.max()) if len(d) else -1, int((d < 0.05).sum())))
    print('   %s (page x %d, y %d): skin points within 40 px: %d on bcbbbe7c\'s, %d on the tip\'s; from each to the nearest skin point of the other film, px: the middle %.2f and the most %.2f (bcbbbe7c\'s to the tip\'s), %.2f and %.2f (the tip\'s to bcbbbe7c\'s); under 0.05 px: %d and %d.'
          % (side, c[0], cy, out[0][0], out[1][0], out[0][1], out[0][2], out[1][1], out[1][2], out[0][3], out[1][3]))
