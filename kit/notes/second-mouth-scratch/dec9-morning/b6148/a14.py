#!/usr/bin/env python3
"""SCRATCH a14.py: see a14.words.txt (after B6148 (1): "the 26 above the outline are not read"). By files alone, at the PAGE'S eye (his face's front, which is
the eye c98.py's reader draws from), the laugh's peak, bcbbbe7c's film: which part stands at each of the 33 dark px over the tooth tops that c101.out names,
the page's own columns and rows. Four places a px. Reads one film file, one record and c101.out; writes nothing. No light, no draw, no bar."""
import io, re, contextlib, numpy as np
BASE = '/tmp/s113/base.film.glb'; LAUGH = '/tmp/l16/str/base_film_laugh_seat26.3.png.record.json'
src0 = open('/tmp/l98/c98.py').read(); cut = src0.index('R = [(lab, read(glb), pg, pc)')
a, b = 'bx = (box[0] - 2, box[1] - 30, box[2] + 2, box[3] + 2)', 'return dict(nU=nU, skin=skin, bx=bx, sg=sg)'
assert src0.count(a) == 1 and src0.count(b) == 1
G = {}
with contextlib.redirect_stdout(io.StringIO()):
    exec(compile(src0[:cut].replace(a, 'bx = (box[0] - 46, box[1] - 30, box[2] + 46, box[3] + 2)').replace(b, 'return dict(nU=nU, nS=nS, nH=nH, nG=nG, nT=nT, nL=nL, bx=bx)'), 'c98.py', 'exec'), G); D = G['read'](BASE)
bx = D['bx']; A = np.stack([D[k] for k in ('nU', 'nS', 'nH', 'nG', 'nT', 'nL')]); NAMES = ('upper teeth', 'skin', 'hollow', 'gum', 'tongue', 'lower teeth')
xs = np.flatnonzero((A[0] == 4).any(0)) + bx[0]; print("CHECK of the eye: upper teeth hold whole px on page x %d to %d by files; the page's outline runs x 774 to 905 (c101.out)." % (xs[0], xs[-1]))
cols = re.findall(r"x (\d+): (\d+) px, y (\d+) to (\d+); the outline's run y (\d+) to (\d+)", open('/tmp/l99/c101.out').read())
print('%d columns, %d px in c101.out.' % (len(cols), sum(int(c[1]) for c in cols)))
tot = {'above': np.zeros(6), 'inside': np.zeros(6)}; npx = {'above': 0, 'inside': 0}
for x, n, y0, y1, t, e in ((int(v) for v in c) for c in cols):
    where = 'above' if y1 < t else 'inside'; out = []
    for y in range(y0, y1 + 1):
        p = A[:, y - bx[1], x - bx[0]]; tot[where] += p; npx[where] += 1
        out.append('y %d: %s%s' % (y, ', '.join('%s %d' % (NAMES[i], p[i]) for i in range(6) if p[i]), '' if p.sum() == 4 else ', none %d' % (4 - p.sum())))
    print("   page x %d, %s the outline's run (y %d to %d): %s" % (x, where.upper(), t, e, '; '.join(out)))
for w in ('above', 'inside'):
    p = tot[w]; print('THE %d PX %s THE OUTLINE, %d places: %s; none of these %d.' % (npx[w], w.upper(), 4 * npx[w], ', '.join('%s %d (%.2f)' % (NAMES[i], p[i], p[i] / (4 * npx[w])) for i in range(6) if p[i]), 4 * npx[w] - p.sum()))
