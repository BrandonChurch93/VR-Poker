#!/usr/bin/env python3
"""SCRATCH a10.py: see a10.words.txt (list line 18, Q3). By files alone, c98.py's reader with the pose's record named and its box widened: what stands just
under the upper lip's edge, column by column, on bcbbbe7c's film and on the tip's, in the laugh and in the hold. For each page column of the mouth: the first
row from the top of the box that is not skin at all four places (the lip's lower edge there), and the parts at the four places of that px and of the 3 px under
it. Printed for the picture's right end (the outermost 40 columns of the opening) and the left, and where the two films differ.
Reads two film files and two records; writes nothing. No light, no draw, no bar."""
import io, contextlib, numpy as np
BASE, TIP = '/tmp/s113/base.film.glb', '/tmp/s113/tip/donnie-head.film.glb'
LAUGH = '/tmp/l16/str/base_film_laugh_seat26.3.png.record.json'
POSES = [('THE LAUGH', LAUGH), ('THE HOLD', '/tmp/l16/str/base_film_hold_seat26.3.png.record.json')]
src0 = open('/tmp/l98/c98.py').read(); cut = src0.index('R = [(lab, read(glb), pg, pc)')
a, b = 'bx = (box[0] - 2, box[1] - 30, box[2] + 2, box[3] + 2)', 'return dict(nU=nU, skin=skin, bx=bx, sg=sg)'
assert src0.count(a) == 1 and src0.count(b) == 1 and src0.count(LAUGH) == 1
NAMES = ('upper teeth', 'skin', 'hollow', 'gum', 'tongue', 'lower teeth')
for pose, rec in POSES:
    src = src0[:cut].replace(LAUGH, rec).replace(a, 'bx = (box[0] - 46, box[1] - 30, box[2] + 46, box[3] + 2)').replace(b, 'return dict(nU=nU, nS=nS, nH=nH, nG=nG, nT=nT, nL=nL, skin=skin, bx=bx, sg=sg)')
    G = {}; out = []
    with contextlib.redirect_stdout(io.StringIO()): exec(compile(src, 'c98.py', 'exec'), G)
    for lab, glb in (("bcbbbe7c's", BASE), ("the tip's", TIP)):
        with contextlib.redirect_stdout(io.StringIO()): D = G['read'](glb)
        bx = D['bx']; A = np.stack([D[k] for k in ('nU', 'nS', 'nH', 'nG', 'nT', 'nL')]); H, W = A.shape[1:]; col = {}
        for x in range(W):
            ys = np.flatnonzero(A[1, :, x] < 4)
            if not len(ys) or ys[0] == 0: continue
            y = int(ys[0]); p = A[:, y:min(H, y + 4), x].sum(1); col[x + bx[0]] = (y + bx[1], p)
        out.append((lab, bx, col))
    (la, bxa, ca), (lb, bxb, cb) = out; xs = sorted(set(ca) & set(cb))
    print('%s: the box page x %d to %d, y %d to %d on both: %s. Columns with an opening under the upper lip: %d on bcbbbe7c\'s (x %d to %d), %d on the tip\'s (x %d to %d).'
          % (pose, bxa[0], bxa[2], bxa[1], bxa[3], 'yes' if tuple(bxa) == tuple(bxb) else 'NO', len(ca), min(ca), max(ca), len(cb), min(cb), max(cb)))
    for side, sel in (("the picture's right, the outermost 40 columns", xs[-40:]), ("the picture's left, the outermost 40 columns", xs[:40]), ('the columns between', xs[40:-40])):
        if not sel: continue
        dy = np.array([ca[x][0] - cb[x][0] for x in sel]); pa = np.array([ca[x][1] for x in sel]).sum(0).astype(float); pb = np.array([cb[x][1] for x in sel]).sum(0).astype(float)
        print('   %s (x %d to %d): the lip\'s lower edge on bcbbbe7c\'s stands %.1f px in the middle from the tip\'s (y grows down), %d px at least and %d px at most; %d columns alike.'
              % (side, sel[0], sel[-1], float(np.median(dy)), dy.min(), dy.max(), int((dy == 0).sum())))
        for lab, p in ((la, pa), (lb, pb)):
            print('      the 4 px from the edge down, %s film, shares of their places: %s' % (lab, ', '.join('%s %.2f' % (nm, p[i] / max(p.sum(), 1)) for i, nm in enumerate(NAMES))))
        if side.startswith("the picture's right"):
            print('      edge row by column, bcbbbe7c\'s: %s' % ' '.join(str(ca[x][0]) for x in sel)); print('      edge row by column, the tip\'s:   %s' % ' '.join(str(cb[x][0]) for x in sel))
