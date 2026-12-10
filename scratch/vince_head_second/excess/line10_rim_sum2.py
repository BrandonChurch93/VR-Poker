#!/usr/bin/env python3
"""line10_rim_sum2.py <tier> <line10_rim_sum.py> <line10_rims.py> -- run in the head's tree. A SUM BY FILES ALONE; no make, no draw, NO BAR.
A CORRECTION OF THE FORM of line10_rim_sum.py, found by line10_rim_more.py (1): that form lifted some showing-skin points that
jawOpen does not move at all, so they would rise as the jaw opens. Here the form is the same in every word but one: a point
whose own fall in jawOpen is under 1 mm at jawOpen 1.0 gets no lift. The rows are printed again for A 2.0 to 4.5 mm, with the
points left out named by number and by where they stand."""
import sys, io, contextlib
sys.dont_write_bytecode = True
import numpy as np
tier = sys.argv[1]; ns = {'__name__': 'carried'}; old = sys.argv; sys.argv = ['x', tier, old[3]]
with contextlib.redirect_stdout(io.StringIO()) as o: exec(compile(open(old[2]).read(), old[2], 'exec'), ns)
sys.argv = old; print(o.getvalue().splitlines()[0]); print(o.getvalue().splitlines()[1])
D, LAUGH, wgt, moved, picture, reads, pose, base, zone, band, kindOf, P, behind, xc, xl = (ns[k] for k in 'D LAUGH wgt moved picture reads pose base zone band kindOf P behind xc xl'.split())
fall = -D['jawOpen'][:, 1].astype(np.float64) * 1000; out = moved & (fall < 1.0); w2 = np.where(fall < 1.0, 0.0, wgt); m2 = w2 > 1e-3
print('  left out (own fall under 1 mm at jawOpen 1.0): %d points: %s' % (out.sum(), ', '.join('%d (share %.2f, %.1f mm inside its corner, y %.1f mm, his %s)' % (i, wgt[i], (xc - P[i, 0] if P[i, 0] > 0 else P[i, 0] - xl) * 1000, P[i, 1] * 1000, 'left' if P[i, 0] > 0 else 'right') for i in np.nonzero(out)[0])))
print('  the corrected form\'s points: %d (%d with the whole lift, %d named behind the lips); the fall of these %.1f to %.1f mm at jawOpen 1.0' % (m2.sum(), (w2 > 0.999).sum(), (m2 & behind).sum(), fall[m2].min(), fall[m2].max()))
print('  A mm | wide mm | his left corner at 0.04, 0.076 (inside the band?) | his right corner | greatest share of a point\'s own fall taken back | cells of the placed opening, corner to 0.15, that showing skin covers, by what they show on the placed file')
for A in (2.0, 2.5, 3.0, 3.5, 4.0, 4.5):
    dJ = D['jawOpen'].copy(); dJ[:, 1] += (A / 1000 * w2 / LAUGH['jawOpen']).astype(np.float32); pic = picture(pose(dJ)); w_, L, R = reads(pic)
    same = pic['shape'] == base['shape'] and abs(pic['x0'] - base['x0']) < 1e-9 and abs(pic['y1'] - base['y1']) < 1e-9; kinds = {}
    if same:
        for gy, gx in zip(*np.nonzero(base['patch'] & zone & (pic['shows'] == 1))): k = kindOf(int(base['tri'][gy, gx])); kinds[k] = kinds.get(k, 0) + 1
    print('  %.1f | %.1f | %.3f, %.3f (%s, %s) | %.3f, %.3f | %.2f | %s' % (A, w_, L[0], L[1], *['inside' if lo <= x <= hi else 'OUTSIDE' for x, (lo, hi) in zip(L, band)], R[0], R[1], (A / LAUGH['jawOpen'] * w2[m2] / fall[m2]).max(), (', '.join('%s %d (%.1f mm2)' % (k, c, c * 0.04) for k, c in sorted(kinds.items(), key=lambda kv: -kv[1])) or 'none') if same else 'the picture\'s frame moved: not counted'))
