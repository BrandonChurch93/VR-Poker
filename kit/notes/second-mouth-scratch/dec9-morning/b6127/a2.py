#!/usr/bin/env python3
"""SCRATCH a2.py: see a2.words.txt (B6127 (5)(a), (b), (c)). By files alone, c98.py's reader with its box widened 44 px at each side: on bcbbbe7c's film, the
tip's film and the kept trial film, (1) the check on the outline; (2) from each end of the outline outward, row by row, the px before the first px that is skin
at all four places, and which parts stand there; (3) the parts at the four places of every px of the outline's first and last columns.
Reads three film files; writes nothing. No light, no draw, no bar."""
import io, contextlib, numpy as np
FILES = [("bcbbbe7c's film 1b847a62", '/tmp/s113/base.film.glb', 2379, 132, (12, 15)), ("the tip's film db9ba1f1", '/tmp/s113/tip/donnie-head.film.glb', 2718, 132, (16, 18)),
         ('the kept trial film 7a0e61ff', '/tmp/l11/w13.film.glb', 2252, 126, (12, 22.5))]
src = open('/tmp/l98/c98.py').read(); cut = src.index('R = [(lab, read(glb), pg, pc)')
a, b = 'bx = (box[0] - 2, box[1] - 30, box[2] + 2, box[3] + 2)', 'return dict(nU=nU, skin=skin, bx=bx, sg=sg)'
assert src.count(a) == 1 and src.count(b) == 1
src = src[:cut].replace(a, 'bx = (box[0] - 46, box[1] - 30, box[2] + 46, box[3] + 2)').replace(b, 'return dict(nU=nU, nS=nS, nH=nH, nG=nG, nT=nT, nL=nL, skin=skin, bx=bx, sg=sg)')
G = {}
with contextlib.redirect_stdout(io.StringIO()): exec(compile(src, 'c98.py', 'exec'), G)
NAMES = ('upper teeth', 'skin', 'hollow', 'gum', 'tongue', 'lower teeth')
for lab, glb, pg, pc, dark in FILES:
    D = G['read'](glb); C = G['cols'](D, 2); s = sum(e - t + 1 for _, t, e, _, _ in C); ok = abs(s - pg) <= 30 and abs(len(C) - pc) <= 1
    bx = D['bx']; A = np.stack([D[k] for k in ('nU', 'nS', 'nH', 'nG', 'nT', 'nL')]); H, W = A.shape[1:]
    print('%s: outline page x %d to %d, %d columns, %d px (the page %d in %d). CHECK %s.' % (lab, C[0][0], C[-1][0], len(C), s, pg, pc, 'met' if ok else 'MISSED'))
    for side, c, d, pd in (("the picture's left end", C[0], -1, dark[0]), ("the picture's right end", C[-1], 1, dark[1])):
        xe, top, end = c[0] - bx[0], c[1] - bx[1], c[2] - bx[1]; gaps = []; parts = np.zeros(7)
        for y in range(max(0, top - 1), min(H - 1, end + 1) + 1):
            x = xe + d; n = 0
            while 0 <= x < W and A[1, y, x] < 4:
                v = A[:, y, x]; parts[:6] += v; parts[6] += 4 - v.sum(); n += 1; x += d
            gaps.append(n if 0 <= x < W else -1)
        g = sorted(gaps); med = (g[(len(g) - 1) >> 1] + g[len(g) >> 1]) / 2; tot = max(parts.sum(), 1)
        print('   %s (page x %d, y %d to %d): px outward before the first px that is skin at all four places, row by row: %s; the middle of them %.1f px (the page\'s dark there: %s px).'
              % (side, c[0], c[1], c[2], ' '.join(str(v) for v in gaps), med, pd))
        print('      those px by part, shares of their places: %s; no draw %.2f' % (', '.join('%s %.2f' % (nm, parts[i] / tot) for i, nm in enumerate(NAMES)), parts[6] / tot))
    for side, c in (('first', C[0]), ('last', C[-1])):
        xe = c[0] - bx[0]
        print('   the outline\'s %s column, page x %d, top down, the places of 4 that are upper teeth / skin / hollow / gum / tongue / lower teeth: %s'
              % (side, c[0], ' | '.join('y %d: %s' % (y + bx[1], ' '.join(str(int(A[i, y, xe])) for i in range(6))) for y in range(c[1] - bx[1], c[2] - bx[1] + 1))))
