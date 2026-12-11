#!/usr/bin/env python3
"""SCRATCH t2_dots21.py <glbio dir> <rough glb> <records' file glb> <far_keep dir> <farlog.py print> <dots2.out>
Line 4: 661,384 at tick 71, its sample .625 .125: the corners of head 6452, 6451 and 3989 on the grid, how near each stands to the rounding's turn, and whether one corner one step over makes the rule cover. Words first: b6018/dots21.words.txt. No bar. Nothing is written."""
import sys, io, json, contextlib, numpy as np
src = open('/tmp/l30/t2_dots5.py').read(); src = src[src.index('import sys, io, json'):src.index("names = {2: 'skin'")]
ns = {'__name__': 'dots16'}; buf = io.StringIO()
with contextlib.redirect_stdout(buf): exec(compile(src, 't2_dots5.py', 'exec'), ns)
P0, T, kind, FAR, part, dP = (ns[k] for k in ('P0', 'T', 'kind', 'FAR', 'part', 'dP'))
s13 = open('/tmp/l30/t2_dots13.py').read(); exec(s13[s13.index('def cover('):s13.index('def points_to(')], globals())

tick, x, y = 71, 661, 384; cx, cy = 2, 0
F = FAR[tick]; S = F['px'](F['W'] + dP @ F['M'].T); Sx, Sy = 16 * x + 4 * cx + 2, 16 * y + 4 * cy + 2
raw = lambda v: (16 * v[0] - 8, 16 * (720 - v[1]) - 8)   # what the rounding sees, in sixteenths: x, and y from the still's foot
back = lambda g: (g[0] + 8, 11520 - (g[1] + 8))
for k in (6452, 6451, 3989):
    cs = [S[T[k, i]] for i in range(3)]; r = [raw(c) for c in cs]; g = [(int(np.rint(a)), int(np.rint(b))) for a, b in r]
    base = bool(cover(back(g[0]), back(g[1]), back(g[2]), np.array([Sx], dtype=np.int64), np.array([Sy], dtype=np.int64), True)[0])
    print('head %d (corners %s): the rule covers the sample as I round: %s' % (k, ' '.join(str(int(q)) for q in T[k]), 'yes' if base else 'no'))
    for i in range(3):
        fx, fy = r[i][0] - np.floor(r[i][0]), r[i][1] - np.floor(r[i][1]); line = '   corner %d: x %.4f, y %.4f sixteenths; from the rounding\'s turn (the half): x %.4f, y %.4f of a sixteenth' % (int(T[k, i]), r[i][0], r[i][1], abs(fx - .5), abs(fy - .5))
        flips = []
        for ax, nm in ((0, 'x'), (1, 'y')):
            f = r[i][ax] - np.floor(r[i][ax]); other = int(np.floor(r[i][ax])) if f >= .5 else int(np.floor(r[i][ax])) + 1
            g2 = [list(q) for q in g]; g2[i][ax] = other
            if bool(cover(back(g2[0]), back(g2[1]), back(g2[2]), np.array([Sx], dtype=np.int64), np.array([Sy], dtype=np.int64), True)[0]) != base: flips.append(nm)
        print(line + '; one step over turns the rule\'s answer: %s' % (' and '.join(flips) if flips else 'neither way'))
print('32-bit carries about 7 figures: a place near 661 px times 16 is near 10,576 sixteenths, so its last figure is about 0.001 of a sixteenth; near 384 px, 6,144 sixteenths, about 0.0005.')
