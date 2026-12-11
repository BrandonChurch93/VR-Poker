#!/usr/bin/env python3
"""SCRATCH a11.py: see a11.words.txt (list line 18, Q17). By files alone, c98.py's reader with the pose's record named and its box widened: on bcbbbe7c's film
and on the tip's, in the hold and in the laugh, the places (4 a px) where the nearest thing to the eye is not skin while skin that faces the eye lies behind
it: how many, which part stands before, how far before (mm along the eye's line), at the picture's right 40 columns of the opening, its left 40 and between.
This is NOT the list's piece_before_skin count and no bar; it is my own quick count for one question. Reads two film files and two records; writes nothing."""
import io, contextlib, numpy as np
BASE, TIP = '/tmp/s113/base.film.glb', '/tmp/s113/tip/donnie-head.film.glb'
LAUGH = '/tmp/l16/str/base_film_laugh_seat26.3.png.record.json'
POSES = [('THE HOLD', '/tmp/l16/str/base_film_hold_seat26.3.png.record.json'), ('THE LAUGH', LAUGH)]
src0 = open('/tmp/l98/c98.py').read(); cut = src0.index('R = [(lab, read(glb), pg, pc)')
a, b = 'bx = (box[0] - 2, box[1] - 30, box[2] + 2, box[3] + 2)', 'return dict(nU=nU, skin=skin, bx=bx, sg=sg)'
assert src0.count(a) == 1 and src0.count(b) == 1 and src0.count(LAUGH) == 1
RET = 'ks = np.flatnonzero(tpart == 0); zs = nearest(SH, TH[ks], z(len(ks)), bx, sg, 2)[0][0]; return dict(nS=nS, bx=bx, m=m, zs=zs, U=U, Lo=Lo, hp=hp)'
NAMES = (('upper teeth', lambda D: D['U']), ('lower teeth', lambda D: D['Lo']), ('hollow', lambda D: D['hp'] == 5), ('gum', lambda D: D['hp'] == 4), ('tongue', lambda D: D['hp'] == 3))
for pose, rec in POSES:
    src = src0[:cut].replace(LAUGH, rec).replace(a, 'bx = (box[0] - 46, box[1] - 30, box[2] + 46, box[3] + 2)').replace(b, RET)
    G = {}; R = []
    with contextlib.redirect_stdout(io.StringIO()): exec(compile(src, 'c98.py', 'exec'), G)
    for lab, glb in (("bcbbbe7c's", BASE), ("the tip's", TIP)):
        with contextlib.redirect_stdout(io.StringIO()): D = G['read'](glb)
        nS = D['nS']; cols = [x for x in range(nS.shape[1]) if (nS[:, x] < 4).any() and nS[0, x] == 4]; R.append((lab, D, cols))
    xs = sorted(set(R[0][2]) & set(R[1][2])); bx = R[0][1]['bx']
    print('%s: %d columns of the opening on both films, page x %d to %d.' % (pose, len(xs), xs[0] + bx[0], xs[-1] + bx[0]))
    for side, sel in (("the picture's right 40 columns", xs[-40:]), ("the picture's left 40 columns", xs[:40]), ('the columns between', xs[40:-40])):
        for lab, D, _ in R:
            c2 = np.zeros(D['m'].shape[1], bool)
            for x in sel: c2[2 * x] = c2[2 * x + 1] = True
            bef = (D['m'] < 1e8) & (D['zs'] < 1e8) & (D['zs'] - D['m'] > 1e-5) & c2[None, :]; gap = (D['zs'] - D['m'])[bef] * 1e3
            by = ', '.join('%s %d' % (nm, int((bef & f(D)).sum())) for nm, f in NAMES)
            print('   %s, %s film: %d places where a part stands before skin that faces the eye (%s); the middle %.2f mm before it, the most %.2f mm.'
                  % (side, lab, int(bef.sum()), by, float(np.median(gap)) if len(gap) else 0, gap.max() if len(gap) else 0))
