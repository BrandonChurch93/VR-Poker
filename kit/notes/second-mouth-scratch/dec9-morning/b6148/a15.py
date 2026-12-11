#!/usr/bin/env python3
"""SCRATCH a15.py: see a15.words.txt. By files alone, at the PAGE'S eye (his face's front), the laugh's peak, bcbbbe7c's film: the gain my ends paint
(teethEndsShade.film of bcbbbe7c's fit) lays at each of the 13 tooth px above the page's outline and the 7 px of the row's end columns that a14.out names.
At each px four places (quarter steps); at each place every upper-teeth triangle that faces the eye and covers it gives its gain; the least and the most
are kept. Reads one film file, one fit file, one record; writes nothing. No light, no draw, no bar."""
import io, json, contextlib, numpy as np
BASE = '/tmp/s113/base.film.glb'
src0 = open('/tmp/l98/c98.py').read(); cut = src0.index('R = [(lab, read(glb), pg, pc)')
a, b = 'bx = (box[0] - 2, box[1] - 30, box[2] + 2, box[3] + 2)', 'return dict(nU=nU, skin=skin, bx=bx, sg=sg)'
assert src0.count(a) == 1 and src0.count(b) == 1
G = {}
with contextlib.redirect_stdout(io.StringIO()):
    exec(compile(src0[:cut].replace(a, 'bx = (box[0] - 46, box[1] - 30, box[2] + 46, box[3] + 2)').replace(b, 'return dict(nU=nU, bx=bx, posed=posed, world=world, px=px, glbio=glbio)'), 'c98.py', 'exec'), G); D = G['read'](BASE)
bx, nU = D['bx'], D['nU']; glbio = D['glbio']; g, bn = glbio.load(BASE); U = glbio.read_draw(g, bn, 'teeth_upper')
P = U['attrs']['POSITION'].reshape(-1, 3).astype(float); T = U['idx'].reshape(-1, 3).astype(int); S = np.asarray(D['px'](D['world'](D['posed'](U))))[:, :2]
fb = json.load(open('/tmp/l99/fit.base.json')); te = fb['teethEndsShade']['film']; xm = (P[:, 0] - (P[:, 0].min() + P[:, 0].max()) / 2) * 1000 / float(fb['scale'])
def gain(x): return np.where(x < 0, np.interp(np.abs(x), [q[0] for q in te['left']], [q[1] for q in te['left']]), np.interp(np.abs(x), [q[0] for q in te['right']], [q[1] for q in te['right']]))
gp = gain(xm); t = S[T]; ar = (t[:, 1, 0] - t[:, 0, 0]) * (t[:, 2, 1] - t[:, 0, 1]) - (t[:, 2, 0] - t[:, 0, 0]) * (t[:, 1, 1] - t[:, 0, 1])
front = ar * (1 if (ar > 0).sum() >= (ar < 0).sum() else -1) > 0; t, gt, xt, ar = t[front], gp[T][front], xm[T][front], ar[front]
print('The stops of the key: left %s, right %s (mm from the row\'s middle, gain). %d upper-teeth triangles face the eye. The points\' px span x %.0f to %.0f.' % (te['left'], te['right'], len(t), S[:, 0].min(), S[:, 0].max()))
def at(x, y):
    """every facing triangle over the place (x, y): its gain there and the piece's x in mm"""
    d = ar; w1 = ((x - t[:, 0, 0]) * (t[:, 2, 1] - t[:, 0, 1]) - (t[:, 2, 0] - t[:, 0, 0]) * (y - t[:, 0, 1])) / d; w2 = ((t[:, 1, 0] - t[:, 0, 0]) * (y - t[:, 0, 1]) - (x - t[:, 0, 0]) * (t[:, 1, 1] - t[:, 0, 1])) / d
    w0 = 1 - w1 - w2; s = (w0 >= 0) & (w1 >= 0) & (w2 >= 0); W = np.c_[w0, w1, w2][s]; return (W * gt[s]).sum(1), (W * xt[s]).sum(1)
def px_read(x, y):
    gs, xs_, n = [], [], 0
    for dx in (0.25, 0.75):
        for dy in (0.25, 0.75):
            ga, xa = at(x + dx, y + dy); n += len(ga) > 0; gs += list(ga); xs_ += list(xa)
    return n, gs, xs_
PXS = [('the 13 tooth px above the outline, left', [(x, 534) for x in range(776, 785)]), ('the 13 tooth px above the outline, right', [(898, 533), (899, 533), (900, 533), (902, 533)]),
       ('the left end column, inside the outline', [(774, y) for y in range(541, 546)]), ('the right end column, inside the outline', [(905, 548), (905, 549)])]
allg = []
for name, L in PXS:
    print(name.upper() + ':')
    for x, y in L:
        n, gs, xs_ = px_read(x, y); a14n = int(nU[y - bx[1], x - bx[0]])
        if gs: allg += gs; print('   page x %d, y %d: places with a facing tooth triangle %d of 4 (a14: upper teeth %d of 4); gain %.3f to %.3f; the piece\'s x %.1f to %.1f mm' % (x, y, n, a14n, min(gs), max(gs), min(xs_), max(xs_)))
        else: print('   page x %d, y %d: places with a facing tooth triangle 0 of 4 (a14: upper teeth %d of 4); no gain read' % (x, y, a14n))
print('OVER ALL THE PLACES READ: gain %.3f to %.3f; places at 0.90 or more: %d of %d.' % (min(allg), max(allg), sum(v >= 0.9 for v in allg), len(allg)))
print('THE ROW\'S MIDDLE, page x 839 and 840, y 540: gain %s.' % ', '.join('%.3f to %.3f' % (min(px_read(x, 540)[1]), max(px_read(x, 540)[1])) for x in (839, 840)))
