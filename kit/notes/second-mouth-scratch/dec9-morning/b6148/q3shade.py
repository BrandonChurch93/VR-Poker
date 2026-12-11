#!/usr/bin/env python3
"""SCRATCH q3shade.py (after B6148; see q3shade.words.txt). By files alone: what my paint of the row's ends (the fit's teethEndsShade.film) does in the page's
row 3 box on bcbbbe7c's film. Reads bcbbbe7c's fit and built report (git show at bcbbbe7c, saved in /tmp/l99), the tip's fit (0743e0b4, one file by gh api, saved),
bcbbbe7c's film file and the laugh's record. Writes nothing. No light, no draw, no make, no bar.
The piece's own x in mm is reckoned back from the film's teeth_upper points: (x - the middle of their least and most x) * 1000 / the fit's scale. That reckoning
is CHECKED against the built report's own counts of shaded points by side before any number is taken from it."""
import io, json, contextlib, numpy as np
BASE = '/tmp/s113/base.film.glb'; LAUGH = '/tmp/l16/str/base_film_laugh_seat26.3.png.record.json'
fb, ft = json.load(open('/tmp/l99/fit.base.json')), json.load(open('/tmp/l99/fit.tip.json')); rep = json.load(open('/tmp/l99/built.base.film.json'))
te = fb['teethEndsShade']['film']; print("bcbbbe7c's fit, teethEndsShade.film: left %s; right %s. The tip's fit (0743e0b4) holds: %s." % (te['left'], te['right'], json.dumps((ft.get('teethEndsShade') or {}).get('film'))))
print("bcbbbe7c's built report: %s" % {s: {k: v for k, v in rep['teethEndsShade'][s].items() if k != 'stops'} for s in ('left', 'right')})
src0 = open('/tmp/l98/c98.py').read(); cut = src0.index('R = [(lab, read(glb), pg, pc)'); b = 'return dict(nU=nU, skin=skin, bx=bx, sg=sg)'
assert src0.count(b) == 1 and src0.count(LAUGH) == 1
G = {}
with contextlib.redirect_stdout(io.StringIO()): exec(compile(src0[:cut].replace(b, 'return dict(posed=posed, world=world, px=px, glbio=glbio)'), 'c98.py', 'exec'), G); D = G['read'](BASE)
posed, world, px, glbio = (D[k] for k in ('posed', 'world', 'px', 'glbio'))
g, bn = glbio.load(BASE); U = glbio.read_draw(g, bn, 'teeth_upper'); P = U['attrs']['POSITION'].reshape(-1, 3).astype(float); T = U['idx'].reshape(-1, 3).astype(int)
S = np.asarray(px(world(posed(U))))[:, :2]; scale = float(fb['scale']); mid = (P[:, 0].min() + P[:, 0].max()) / 2; xm = (P[:, 0] - mid) * 1000 / scale
print('teeth_upper: %d points, %d triangles; the piece\'s x reckoned back: %.2f to %.2f mm (scale %.2f).' % (len(P), len(T), xm.min(), xm.max(), scale))
def gain(x): return np.where(x < 0, np.interp(np.abs(x), [q[0] for q in te['left']], [q[1] for q in te['left']]), np.interp(np.abs(x), [q[0] for q in te['right']], [q[1] for q in te['right']]))
gp = gain(xm)
for side, pick in (('left', xm < 0), ('right', xm >= 0)):
    r = rep['teethEndsShade'][side]; print('   CHECK %s: my reckoning shades %d of %d points, least gain %.4f; the built report says %d of %d, least gain %s.' % (side, int((pick & (gp < 1)).sum()), int(pick.sum()), gp[pick].min(), r['upperTeethPointsShaded'], r['ofUpperTeethPointsAtThatSide'], r['leastGain']))
# the page's row 3 box at the seat's eye, by rule P's row on the still (q2ends.out): cut x 128 to 258, so page x 770 to 900; a sixth = 22 columns; the middle third columns 44 to 86
x0, n = 770, 131; sixth, third = round(n / 6), round(n / 3)
a = S[T]; ar = 0.5 * ((a[:, 1, 0] - a[:, 0, 0]) * (a[:, 2, 1] - a[:, 0, 1]) - (a[:, 2, 0] - a[:, 0, 0]) * (a[:, 1, 1] - a[:, 0, 1])); cx = a[:, :, 0].mean(1); gt = gp[T].mean(1); xt = xm[T].mean(1)
sign = 1 if (ar > 0).sum() >= (ar < 0).sum() else -1; front = ar * sign > 0
print('THE LAUGH\'S PEAK from the seat\'s eye. Triangles of the upper row that face the eye: %d of %d. Each band: the mean gain of my paint, each triangle weighed by its px (not by what the lips hide).' % (int(front.sum()), len(T)))
for nm, lo, hi in (("the picture's left end band", x0, x0 + sixth - 1), ("the middle third", x0 + third, x0 + n - third - 1), ("the picture's right end band", x0 + n - sixth, x0 + n - 1)):
    s = front & (cx >= lo) & (cx < hi + 1); w = np.abs(ar[s])
    print('   %s (page x %d to %d): %d triangles, %.0f px; the piece\'s x %.1f to %.1f mm; gain: mean %.3f, least %.3f, most %.3f.' % (nm, lo, hi, int(s.sum()), w.sum(), xt[s].min(), xt[s].max(), float((gt[s] * w).sum() / w.sum()), gt[s].min(), gt[s].max()))
print("Beside, q2ends.out, rule P, the laugh from the seat: left the copy 0.932, bcbbbe7c's 0.867, the tip's 0.952; right 0.700, 0.741, 0.890.")
