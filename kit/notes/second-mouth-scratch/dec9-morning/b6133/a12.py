#!/usr/bin/env python3
"""SCRATCH a12.py: see a12.words.txt (list line 18; Q17 was wrong). By files alone, c98.py's reader with the pose's record named and its box widened: in the
hold and the laugh, the skin points of the head's draw that stand within 4 px of the upper lip's seen edge on bcbbbe7c's film (the first row, top down, that
is not skin at all four places, column by column): how many, how many differ between bcbbbe7c's film and the tip's, by how much, and which way.
Reads two film files and two records; writes nothing. No light, no draw, no bar."""
import io, contextlib, numpy as np
BASE, TIP = '/tmp/s113/base.film.glb', '/tmp/s113/tip/donnie-head.film.glb'
LAUGH = '/tmp/l16/str/base_film_laugh_seat26.3.png.record.json'
import sys
POSES = [('THE HOLD', '/tmp/l16/str/base_film_hold_seat26.3.png.record.json'), ('THE LAUGH', LAUGH)]
if len(sys.argv) > 1 and sys.argv[1] == 'spoken': POSES = [('THE SPOKEN SHAPE', '/tmp/l16/str/base_film_spoken_seat26.3.png.record.json')]   # a12b
src0 = open('/tmp/l98/c98.py').read(); cut = src0.index('R = [(lab, read(glb), pg, pc)')
a, b = 'bx = (box[0] - 2, box[1] - 30, box[2] + 2, box[3] + 2)', 'return dict(nU=nU, skin=skin, bx=bx, sg=sg)'
assert src0.count(a) == 1 and src0.count(b) == 1 and src0.count(LAUGH) == 1
for pose, rec in POSES:
    src = src0[:cut].replace(LAUGH, rec).replace(a, 'bx = (box[0] - 46, box[1] - 30, box[2] + 46, box[3] + 2)').replace(b, 'return dict(nS=nS, bx=bx, posed=posed, world=world, px=px, glbio=glbio)')
    G = {}
    with contextlib.redirect_stdout(io.StringIO()): exec(compile(src, 'c98.py', 'exec'), G); D = G['read'](BASE)
    nS, bx, posed, world, px, glbio = (D[k] for k in ('nS', 'bx', 'posed', 'world', 'px', 'glbio')); edge = {}
    for x in range(nS.shape[1]):
        ys = np.flatnonzero(nS[:, x] < 4)
        if len(ys) and ys[0] > 0: edge[x + bx[0]] = int(ys[0]) + bx[1]
    def head(path):
        g, bn = glbio.load(path); H = glbio.read_draw(g, bn, 'head'); n = len(H['attrs']['POSITION'].reshape(-1, 3)); S = np.asarray(px(world(posed(H))))[:, :2]
        used = np.zeros(n, bool); used[np.unique(H['idx'])] = True; return S, used & (np.round(H['attrs']['_PART'].reshape(n, -1)[:, 0]).astype(int) == 0)
    (SA, kA), (ST, kT) = head(BASE), head(TIP); xs = sorted(edge); k = kA & kT
    cx = np.floor(SA[:, 0]).astype(int); ey = np.array([edge.get(int(v), -999) for v in cx]); nearE = k & (ey > 0) & (np.abs(SA[:, 1] - ey) <= 4)
    print('%s: bcbbbe7c\'s seen edge of the upper lip on %d columns, page x %d to %d; %d skin points within 4 px of it.' % (pose, len(xs), xs[0], xs[-1], int(nearE.sum())))
    for side, lo, hi in (("the picture's right 40 columns", xs[-40], xs[-1]), ("the picture's left 40 columns", xs[0], xs[39]), ('the columns between', xs[40], xs[-41])):
        s = nearE & (cx >= lo) & (cx <= hi); d = ST[s] - SA[s]; dp = np.linalg.norm(d, axis=1); mv = dp >= 0.05
        print('   %s (x %d to %d): %d points; %d differ between the films by 0.05 px or more; of those the middle move %.2f px, the most %.2f px; the tip\'s stand a mean %.2f px in x and %.2f px in y from bcbbbe7c\'s (y grows down).'
              % (side, lo, hi, int(s.sum()), int(mv.sum()), float(np.median(dp[mv])) if mv.any() else 0, dp.max() if len(dp) else 0, d[mv, 0].mean() if mv.any() else 0, d[mv, 1].mean() if mv.any() else 0))
