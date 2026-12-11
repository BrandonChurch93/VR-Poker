#!/usr/bin/env python3
"""SCRATCH a13.py: see a13.words.txt. PUTS RIGHT a slip of mine: c98.py's reader (and so a2 to a12 and q3shade) draws from HIS FACE'S FRONT, the page's eye;
the sheets' cells and z2's px are from the SEAT'S eye. q1.page's Q26 and q3shade's S3 set seat px on front px. Here the same reader is turned to the seat's eye
(the record's own camera place) by one line of the source it runs in memory; no file is changed. Reads two film files, records, the fit; writes nothing.
1. THE CHECK of the seat's eye: the upper row's own columns by parts, beside the row rule P finds on the seat's still (q2ends.out).
2. z2's box (page x 882 to 912, y 523 to 535 in the seat's px, IF his px are his cell's own): the upper lip's seen edge by column on both films; what stands in the box.
3. q3shade's S3 again, at each eye with that eye's own row: the mean gain of my ends paint on the end bands and the middle third."""
import io, json, contextlib, numpy as np
BASE, TIP = '/tmp/s113/base.film.glb', '/tmp/s113/tip/donnie-head.film.glb'
LAUGH = '/tmp/l16/str/base_film_laugh_seat26.3.png.record.json'
POSES = [("THE LAUGH'S PEAK", LAUGH, (770, 900)), ('THE HOLD', '/tmp/l16/str/base_film_hold_seat26.3.png.record.json', (773, 897))]
src0 = open('/tmp/l98/c98.py').read(); cut = src0.index('R = [(lab, read(glb), pg, pc)')
a, b, c = 'bx = (box[0] - 2, box[1] - 30, box[2] + 2, box[3] + 2)', 'return dict(nU=nU, skin=skin, bx=bx, sg=sg)', '(aim + dist * fwd)'
assert src0.count(a) == 1 and src0.count(b) == 1 and src0.count(LAUGH) == 1 and src0.count(c) == 1
OLD, NEW = 'px = eyeof(aim + dist * fwd, aim,', 'px = eyeof(eye, aim,'
NAMES = ('upper teeth', 'skin', 'hollow', 'gum', 'tongue', 'lower teeth'); X0, X1, Y0, Y1 = 882, 912, 523, 535
def reader(rec, seat):
    src = src0[:cut].replace(LAUGH, rec).replace(a, 'bx = (box[0] - 46, box[1] - 30, box[2] + 46, box[3] + 2)').replace(b, 'return dict(nU=nU, nS=nS, nH=nH, nG=nG, nT=nT, nL=nL, bx=bx, posed=posed, world=world, px=px, glbio=glbio)')
    if seat: src = src.replace(c, "G['eye']")
    G = {}
    with contextlib.redirect_stdout(io.StringIO()): exec(compile(src, 'c98.py', 'exec'), G)
    if seat:
        n = sum(OLD in l for l in G['src']); assert n == 1, n; G['src'] = [l.replace(OLD, NEW) for l in G['src']]
    def rd(glb):
        with contextlib.redirect_stdout(io.StringIO()): return G['read'](glb)
    return rd
for pose, rec, prow in POSES:
    rd = reader(rec, True); out = []
    for lab, glb in (("bcbbbe7c's", BASE), ("the tip's", TIP)):
        D = rd(glb); bx = D['bx']; A = np.stack([D[k] for k in ('nU', 'nS', 'nH', 'nG', 'nT', 'nL')]); out.append((lab, bx, A))
    print("%s, FROM THE SEAT'S EYE." % pose)
    for lab, bx, A in out:
        xs = np.flatnonzero(A[0].sum(0) > 0) + bx[0]; full = np.flatnonzero((A[0] == 4).any(0)) + bx[0]
        print("   1. CHECK, %s film: upper teeth stand at some place on page x %d to %d (%d columns), whole px on x %d to %d; rule P's row on the seat's still of bcbbbe7c's: x %d to %d." % (lab, xs[0], xs[-1], len(xs), full[0], full[-1], prow[0], prow[1]))
    ed = []
    for lab, bx, A in out:
        e = []
        for x in range(X0, X1 + 1):
            ys = np.flatnonzero(A[1][:, x - bx[0]] < 4); e.append(int(ys[0]) + bx[1] if len(ys) and ys[0] > 0 else -1)
        ed.append(e); print("   2. the upper lip's seen edge, page x %d to %d, %s: %s" % (X0, X1, lab, ' '.join(str(v) for v in e)))
    d = np.array(ed[0]) - np.array(ed[1]); ok = (np.array(ed[0]) > 0) & (np.array(ed[1]) > 0)
    print("      bcbbbe7c's edge stands from the tip's (y grows down): %d px at least, %d px at most, %.1f in the middle, on %d columns of %d; lower by 3 px or more on %d." % (d[ok].min(), d[ok].max(), float(np.median(d[ok])), int(ok.sum()), len(d), int((d[ok] >= 3).sum())))
    for lab, bx, A in out:
        p = A[:, Y0 - bx[1]:Y1 + 1 - bx[1], X0 - bx[0]:X1 + 1 - bx[0]].sum((1, 2)).astype(float); tot = 4.0 * (Y1 - Y0 + 1) * (X1 - X0 + 1)
        print("      the box x %d to %d, y %d to %d, %s film, shares of its places: %s; none of these %.2f." % (X0, X1, Y0, Y1, lab, ', '.join('%s %.2f' % (nm, p[i] / tot) for i, nm in enumerate(NAMES)), 1 - p.sum() / tot))
# 3. q3shade's S3 again
fb = json.load(open('/tmp/l99/fit.base.json')); te = fb['teethEndsShade']['film']
def gain(x): return np.where(x < 0, np.interp(np.abs(x), [q[0] for q in te['left']], [q[1] for q in te['left']]), np.interp(np.abs(x), [q[0] for q in te['right']], [q[1] for q in te['right']]))
print("3. MY ENDS PAINT ON THE ROW 3 BOX, the laugh's peak, bcbbbe7c's film, each eye with its own row (mean gain by px of the triangles that face the eye; what the lips hide is not taken off):")
for eye, seat, (x0, x1) in (("his face's front, the page's eye; the row's own columns x 774 to 905 (c101.out)", False, (774, 905)), ("the seat's eye; the row rule P finds on the still, x 770 to 900 (q2ends.out)", True, (770, 900))):
    D = reader(LAUGH, seat)(BASE); glbio = D['glbio']; g, bn = glbio.load(BASE); U = glbio.read_draw(g, bn, 'teeth_upper'); P = U['attrs']['POSITION'].reshape(-1, 3).astype(float); T = U['idx'].reshape(-1, 3).astype(int)
    S = np.asarray(D['px'](D['world'](D['posed'](U))))[:, :2]; xm = (P[:, 0] - (P[:, 0].min() + P[:, 0].max()) / 2) * 1000 / float(fb['scale']); gp = gain(xm)
    t = S[T]; ar = 0.5 * ((t[:, 1, 0] - t[:, 0, 0]) * (t[:, 2, 1] - t[:, 0, 1]) - (t[:, 2, 0] - t[:, 0, 0]) * (t[:, 1, 1] - t[:, 0, 1])); cx = t[:, :, 0].mean(1); gt = gp[T].mean(1); xt = xm[T].mean(1)
    front = ar * (1 if (ar > 0).sum() >= (ar < 0).sum() else -1) > 0; n = x1 - x0 + 1; sixth, third = round(n / 6), round(n / 3); o = []
    for nm, lo, hi in (('left end band', x0, x0 + sixth - 1), ('middle third', x0 + third, x0 + n - third - 1), ('right end band', x0 + n - sixth, x1)):
        s = front & (cx >= lo) & (cx < hi + 1); w = np.abs(ar[s]); o.append('%s x %d to %d: %.3f (%.3f to %.3f; the piece\'s x %.1f to %.1f mm; %.0f px)' % (nm, lo, hi, float((gt[s] * w).sum() / w.sum()), gt[s].min(), gt[s].max(), xt[s].min(), xt[s].max(), w.sum()))
    print('   %s. The points\' px span x %.0f to %.0f. %s' % (eye, S[:, 0].min(), S[:, 0].max(), '; '.join(o)))
