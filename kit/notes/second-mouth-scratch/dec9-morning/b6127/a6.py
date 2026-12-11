#!/usr/bin/env python3
"""SCRATCH a6.py: see a6.words.txt (B6127 (5)(a)). By files alone, a2.py's reader. The page's dark at a corner is the middle, over the rows of the lit row's
end column and one row above and below, of the dark run outward. Here, by files: on bcbbbe7c's film and on the tip's, the opening outward from the outline's end
(px before the first px that is skin at all four places) at every row from y 524 to 554, and its middle over (a) the film's own end column's rows and (b) the
other film's end column's rows. Two by two at each end: which rows count is the row's place (mine); how long the opening is at a row is the skin's.
Reads two film files; writes nothing. No light, no draw, no bar."""
import io, contextlib, numpy as np
FILES = [("bcbbbe7c's", '/tmp/s113/base.film.glb'), ("the tip's", '/tmp/s113/tip/donnie-head.film.glb')]
src = open('/tmp/l98/c98.py').read(); cut = src.index('R = [(lab, read(glb), pg, pc)')
a, b = 'bx = (box[0] - 2, box[1] - 30, box[2] + 2, box[3] + 2)', 'return dict(nU=nU, skin=skin, bx=bx, sg=sg)'
assert src.count(a) == 1 and src.count(b) == 1
src = src[:cut].replace(a, 'bx = (box[0] - 46, box[1] - 30, box[2] + 46, box[3] + 2)').replace(b, 'return dict(nU=nU, nS=nS, skin=skin, bx=bx, sg=sg)')
G = {}
with contextlib.redirect_stdout(io.StringIO()): exec(compile(src, 'c98.py', 'exec'), G)
Y0, Y1 = 524, 554; R = []
for lab, glb in FILES:
    D = G['read'](glb); C = G['cols'](D, 2); bx = D['bx']; S = D['nS']; H, W = S.shape; ends = []
    for c, d in ((C[0], -1), (C[-1], 1)):
        g = {}
        for py in range(Y0, Y1 + 1):
            y = py - bx[1]; x = c[0] - bx[0] + d; n = 0
            if not 0 <= y < H: continue
            while 0 <= x < W and S[y, x] < 4: n += 1; x += d
            g[py] = n if 0 <= x < W else -1
        ends.append((c[0], c[1] - 1, c[2] + 1, g))
    R.append((lab, ends))
mid = lambda v: (sorted(v)[(len(v) - 1) >> 1] + sorted(v)[len(v) >> 1]) / 2.0
for e, side in ((0, "THE PICTURE'S LEFT END"), (1, "THE PICTURE'S RIGHT END")):
    print(side)
    for lab, ends in R:
        x, ya, yb, g = ends[e]; print('   %s film: the outline\'s end at page x %d; its end column\'s rows and one each side, y %d to %d. The opening outward at y %d to %d: %s' % (lab, x, ya, yb, Y0, Y1, ' '.join(str(g[y]) for y in range(Y0, Y1 + 1))))
    for lo, eo in R:
        for lr, er in R:
            _, ya, yb, _ = er[e]; g = eo[e][3]; v = [g[y] for y in range(ya, yb + 1)]
            print('   the middle of %s opening over %s rows (y %d to %d): %.1f px' % (lo, lr, ya, yb, mid(v)))
