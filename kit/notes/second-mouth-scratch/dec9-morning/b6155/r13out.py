#!/usr/bin/env python3
"""SCRATCH r13out.py: see r13out.words.txt. Film row 13: what stands outward of the upper row's two ends, column by column, by my reader's laying
(c98.py: the page's eye, his face's front, the laugh's peak, bcbbbe7c's film). Reads one film file and one record; writes nothing. No knob stepped."""
import io, contextlib, numpy as np
BASE = '/tmp/s113/base.film.glb'
src0 = open('/tmp/l98/c98.py').read(); cut = src0.index('R = [(lab, read(glb), pg, pc)')
a, b = 'bx = (box[0] - 2, box[1] - 30, box[2] + 2, box[3] + 2)', 'return dict(nU=nU, skin=skin, bx=bx, sg=sg)'
assert src0.count(a) == 1 and src0.count(b) == 1
G = {}
with contextlib.redirect_stdout(io.StringIO()):
    exec(compile(src0[:cut].replace(a, 'bx = (box[0] - 46, box[1] - 30, box[2] + 46, box[3] + 2)').replace(b, 'return dict(nU=nU, nS=nS, nH=nH, nG=nG, nT=nT, nL=nL, bx=bx)'), 'c98.py', 'exec'), G); D = G['read'](BASE)
bx = D['bx']; N = {k: D[k] for k in ('nU', 'nL', 'nH', 'nG', 'nT', 'nS')}; names = {'nU': 'upper teeth', 'nL': 'lower teeth', 'nH': 'hollow', 'nG': 'gums', 'nT': 'tongue', 'nS': 'skin'}
cu = np.flatnonzero((N['nU'] >= 1).any(0)); x0, x1 = cu[0] + bx[0], cu[-1] + bx[0]
print('THE LAYING: the box page x %d to %d, y %d to %d; upper teeth at 1 place of 4 or more on page x %d to %d (the page\'s outline: 774 to 905; its row as lit 775 to 904).' % (bx[0], bx[2], bx[1], bx[3], x0, x1))
def end(nm, xe, step, ys, dark):
    print('%s. Rows page y %d to %d (%d rows, 4 places a px). The page\'s dark runs %d px outward of the lit row\'s end. Places by their nearest draw, a column a line:' % (nm, ys[0], ys[-1], len(ys), dark))
    first_skin = None; tot = 4 * len(ys)
    for k in range(0, 31):
        x = xe + step * k; c = x - bx[0]
        if c < 0 or c >= N['nU'].shape[1]: break
        cnt = {q: int(N[q][ys[0] - bx[1]: ys[-1] - bx[1] + 1, c].sum()) for q in N}; none = tot - sum(cnt.values()); top = max(cnt, key=cnt.get)
        if first_skin is None and k > 0 and cnt['nS'] * 2 > tot: first_skin = k
        print('   %2d px out, page x %d: %s%s; most: %s' % (k, x, ', '.join('%s %d' % (names[q], cnt[q]) for q in N if cnt[q]), (', nothing %d' % none) if none else '', names[top]))
    print('   THE SKIN FIRST HOLDS MOST PLACES %s px out of the outline\'s end column (the lit row ends 1 px inside that column; the page\'s dark ends %d px out of the lit row).' % (first_skin, dark))
end('THE PICTURE\'S LEFT END (his right), outward from the outline\'s end column page x 774', 774, -1, list(range(534, 547)), 12)
end('THE PICTURE\'S RIGHT END (his left), outward from the outline\'s end column page x 905', 905, +1, list(range(533, 551)), 15)
print('NOT READ: a Lum; which px the page reads dark; the copy.')
