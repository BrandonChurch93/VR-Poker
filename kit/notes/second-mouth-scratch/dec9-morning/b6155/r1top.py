#!/usr/bin/env python3
"""SCRATCH r1top.py: see r1top.words.txt. Film row 1, the 13 px of the tooth's top row. By files at rest, at the PAGE'S eye (his face's front), the
laugh's peak, bcbbbe7c's film: the two paints my fit lays on the upper row (teethTopShade.film, teethEndsShade.film) at each of the 13 px and the three
px under each. a15.py's own laying. Reads one film file, one piece file, one fit file, one record; writes nothing. No knob stepped, no light, no draw."""
import io, json, contextlib, numpy as np
BASE = '/tmp/s113/base.film.glb'; PIECE = '/tmp/l100/piece.film.npz'
src0 = open('/tmp/l98/c98.py').read(); cut = src0.index('R = [(lab, read(glb), pg, pc)')
a, b = 'bx = (box[0] - 2, box[1] - 30, box[2] + 2, box[3] + 2)', 'return dict(nU=nU, skin=skin, bx=bx, sg=sg)'
assert src0.count(a) == 1 and src0.count(b) == 1
G = {}
with contextlib.redirect_stdout(io.StringIO()):
    exec(compile(src0[:cut].replace(a, 'bx = (box[0] - 46, box[1] - 30, box[2] + 46, box[3] + 2)').replace(b, 'return dict(nU=nU, bx=bx, posed=posed, world=world, px=px, glbio=glbio)'), 'c98.py', 'exec'), G); D = G['read'](BASE)
bx, nU = D['bx'], D['nU']; glbio = D['glbio']; g, bn = glbio.load(BASE); U = glbio.read_draw(g, bn, 'teeth_upper')
P = U['attrs']['POSITION'].reshape(-1, 3).astype(float); T = U['idx'].reshape(-1, 3).astype(int); S = np.asarray(D['px'](D['world'](D['posed'](U))))[:, :2]
fb = json.load(open('/tmp/l99/fit.base.json')); te = fb['teethEndsShade']['film']; tt = fb['teethTopShade']['film']
xm = (P[:, 0] - (P[:, 0].min() + P[:, 0].max()) / 2) * 1000 / float(fb['scale'])
ends = np.where(xm < 0, np.interp(np.abs(xm), [q[0] for q in te['left']], [q[1] for q in te['left']]), np.interp(np.abs(xm), [q[0] for q in te['right']], [q[1] for q in te['right']]))
z = np.load(PIECE, allow_pickle=True); m1 = z['part'] == 1; pv = z['v'][m1].astype(float); pc = z['col'][m1].astype(float)
assert len(pv) == len(P), 'the piece\'s upper teeth and the film\'s teeth_upper hold the same count of points'
yp = pv[:, 1]; top = 1.0 - (1.0 - float(tt['gain'])) * np.clip((yp - float(tt['from'])) / (float(tt['to']) - float(tt['from'])), 0, 1)
FC = np.asarray(U['attrs']['COLOR_0'], float)[:, :3]
print('THE PAINTS in bcbbbe7c\'s fit: teethTopShade.film %s; teethEndsShade.film left %s, right %s.' % (json.dumps(tt), te['left'], te['right']))
print('THE POINTS: %d in the film\'s teeth_upper, %d in the piece\'s upper teeth (part 1). The piece\'s height y %.2f to %.2f mm.' % (len(P), len(pv), yp.min(), yp.max()))
# the check, point by point: is the order the same, and is the file's colour the piece's colour times top times ends?
cx = np.corrcoef(pv[:, 0], P[:, 0])[0, 1]; cy = np.corrcoef(pv[:, 1], P[:, 1])[0, 1]
print('THE CHECK, 1: point for point the piece\'s x against the film\'s x at rest correlates %.4f, the y %.4f.' % (cx, cy))
ok = pc.min(1) > 0.02; ratio = FC[ok] / pc[ok]; want = (top * ends)[ok]
for nm, rr in (('as the numbers lie', ratio), ('the file\'s colour raised to 1/2.2', FC[ok] ** (1 / 2.2) / pc[ok]), ('the piece\'s colour raised to 2.2', FC[ok] / pc[ok] ** 2.2)):
    d = np.abs(rr.mean(1) - want)
    print('THE CHECK, 2 (%s): the file\'s colour over the piece\'s, against top times ends: within 0.02 at %d of %d points; the greatest miss %.3f; the middle miss %.3f' % (nm, (d <= 0.02).sum(), len(d), d.max(), np.median(d)))
tot = FC.mean(1) / np.maximum(pc.mean(1), 1e-6)
t = S[T]; ar = (t[:, 1, 0] - t[:, 0, 0]) * (t[:, 2, 1] - t[:, 0, 1]) - (t[:, 2, 0] - t[:, 0, 0]) * (t[:, 1, 1] - t[:, 0, 1])
front = ar * (1 if (ar > 0).sum() >= (ar < 0).sum() else -1) > 0; t, ar = t[front], ar[front]
vals = {k: v[T][front] for k, v in (('top', top), ('ends', ends), ('y', yp), ('file', tot))}
def at(x, y):
    d = ar; w1 = ((x - t[:, 0, 0]) * (t[:, 2, 1] - t[:, 0, 1]) - (t[:, 2, 0] - t[:, 0, 0]) * (y - t[:, 0, 1])) / d; w2 = ((t[:, 1, 0] - t[:, 0, 0]) * (y - t[:, 0, 1]) - (x - t[:, 0, 0]) * (t[:, 1, 1] - t[:, 0, 1])) / d
    w0 = 1 - w1 - w2; s = (w0 >= 0) & (w1 >= 0) & (w2 >= 0); W = np.c_[w0, w1, w2][s]; return {k: (W * v[s]).sum(1) for k, v in vals.items()}
def px_read(x, y):
    out = {k: [] for k in vals}; n = 0
    for dx in (0.25, 0.75):
        for dy in (0.25, 0.75):
            r = at(x + dx, y + dy); n += len(r['top']) > 0
            for k in out: out[k] += list(r[k])
    return n, out
PXS = [('LEFT, page x 776 to 784, the top row y 534', [(x, 534) for x in range(776, 785)]), ('RIGHT, page x 898, 899, 900, 902, the top row y 533', [(898, 533), (899, 533), (900, 533), (902, 533)])]
print('AT THE PX. For each: places of 4 with a facing tooth triangle; the top paint; the ends paint; top times ends; the file\'s colour over the piece\'s; the piece\'s height in mm. Means over the places.')
summ = {}
for name, L in PXS:
    print(name + ':')
    for x, y in L:
        row = []
        for k in range(4):
            n, o = px_read(x, y + k)
            if o['top']:
                tp, en, fl, yy = (float(np.mean(o[q])) for q in ('top', 'ends', 'file', 'y')); row.append('%d of 4: %.2f x %.2f = %.2f (file %.2f) at %.1f mm' % (n, tp, en, tp * en, fl, yy)); summ.setdefault((name[:4], k), []).append((tp, en, tp * en, fl))
            else: row.append('0 of 4')
        print('   x %d: the top row  %s | 1 under  %s | 2 under  %s | 3 under  %s' % (x, row[0], row[1], row[2], row[3]))
print('THE SUM, means over the px read (top paint, ends paint, their product, the file\'s colour over the piece\'s):')
for (sd, k), v in sorted(summ.items()):
    v = np.array(v); print('   %s %s: top %.2f to %.2f (mean %.2f); ends %.2f to %.2f; product %.2f to %.2f (mean %.2f); file %.2f to %.2f; %d px' % (
        sd, ('the top row', '1 px under', '2 px under', '3 px under')[k], v[:, 0].min(), v[:, 0].max(), v[:, 0].mean(), v[:, 1].min(), v[:, 1].max(), v[:, 2].min(), v[:, 2].max(), v[:, 2].mean(), v[:, 3].min(), v[:, 3].max(), len(v)))
n, o = px_read(839, 540); print('THE ROW\'S MIDDLE, page x 839, y 540: top %.2f, ends %.2f, file %.2f, at %.1f mm.' % (np.mean(o['top']), np.mean(o['ends']), np.mean(o['file']), np.mean(o['y'])))
print('NOT READ: a Lum; the lamps; how much of each px the lip\'s edge takes in the page\'s draw; the page\'s colour rule.')
