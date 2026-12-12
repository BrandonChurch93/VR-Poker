#!/usr/bin/env python3
# c184.py <c160's own eight words, the print limit sixth>  -- B6881 (2): by file alone.
# How many px carry mouthSmileLeft's NORMAL step at all, in row 1's block and out of it.
# A px carries it when the triangle in front at its middle (by depth among the head and the two teeth pieces, the base
# film's points moved by the still's weights, as c123 sets them) is the head's and has a point whose stored step is not 0.
# The whole 1600 x 900 screen is sorted by depth, triangle by triangle. c179's code is run to the letter up to its line
# "# controls at the listed px" for the films, the steps and the pieces.
# NOT READ: whether the page draws another thing in front (the body, a hand, the table). Writes nothing. Meets nothing.
import sys, json, time
import numpy as np
SRC9 = open('/tmp/l99/c179.py').read().split('\n')
a9 = [k for k, s in enumerate(SRC9) if s.startswith('import sys')][0]; b9 = [k for k, s in enumerate(SRC9) if s.startswith('# controls at the listed px')][0]
exec('\n'.join(SRC9[a9:b9]))
SW, SH = 1600, 900
zb = np.full((SH, SW), np.inf); pid = np.full((SH, SW), -1, dtype=int); tid = np.full((SH, SW), -1, dtype=int); ntri = 0
for pi, nm in enumerate(PARTS):
    d = D[nm]; TT = d['px'][d['tri']]; ZZ = d['z'][d['tri']]
    fin = np.isfinite(TT).all(axis=(1, 2)) & np.isfinite(ZZ).all(axis=1)
    fin &= (TT[:, :, 0].max(axis=1) >= 0) & (TT[:, :, 0].min(axis=1) <= SW) & (TT[:, :, 1].max(axis=1) >= 0) & (TT[:, :, 1].min(axis=1) <= SH)
    for t in np.where(fin)[0]:
        a, b, c = TT[t]
        x0 = max(0, int(np.ceil(min(a[0], b[0], c[0]) - 0.5))); x1 = min(SW - 1, int(np.floor(max(a[0], b[0], c[0]) - 0.5)))
        y0 = max(0, int(np.ceil(min(a[1], b[1], c[1]) - 0.5))); y1 = min(SH - 1, int(np.floor(max(a[1], b[1], c[1]) - 0.5)))
        if x1 < x0 or y1 < y0: continue
        den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(den) < 1e-12: continue
        X, Y = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
        w0 = ((b[1] - c[1]) * (X - c[0]) + (c[0] - b[0]) * (Y - c[1])) / den; w1 = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / den; w2 = 1 - w0 - w1
        ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
        if not ins.any(): continue
        z = w0 * ZZ[t, 0] + w1 * ZZ[t, 1] + w2 * ZZ[t, 2]; sub = zb[y0:y1 + 1, x0:x1 + 1]; upd = ins & (z < sub)
        if not upd.any(): continue
        sub[upd] = z[upd]; pid[y0:y1 + 1, x0:x1 + 1][upd] = pi; tid[y0:y1 + 1, x0:x1 + 1][upd] = t; ntri += 1
blk = np.zeros((SH, SW), dtype=bool); blk[Y0:Y1 + 1, X0:X1 + 1] = True
out('THE SCREEN %d x %d, sorted by depth: px with the head in front %d, teeth_upper %d, teeth_lower %d; triangles that won a px %d' % (SW, SH, int((pid == 0).sum()), int((pid == 1).sum()), int((pid == 2).sum()), ntri))
out('CONTROL, row 1\'s block: head %d, teeth_upper %d, teeth_lower %d, none %d (c179 had 3124, 2288, 0, 0)' % (int(((pid == 0) & blk).sum()), int(((pid == 1) & blk).sum()), int(((pid == 2) & blk).sum()), int(((pid == -1) & blk).sum())))
sl = [s for s in steps if s[0] == 'mouthSmileLeft']
if not sl: out('NOT READ: no step named mouthSmileLeft with a weight'); done()
nm_, w_, d_ = sl[0]; ln = np.linalg.norm(d_, axis=1) * abs(w_)
out('mouthSmileLeft\'s stored NORMAL step (weight %.3f): not 0 at %d of the head\'s %d points; its length times the weight: mean over those %.3f, most %.3f; 0.1 or more at %d points, 0.3 or more at %d' % (
    w_, int((ln > 0).sum()), len(ln), float(ln[ln > 0].mean()) if (ln > 0).any() else 0.0, float(ln.max()), int((ln >= 0.1).sum()), int((ln >= 0.3).sum())))
head = pid == 0; corner = np.zeros((SH, SW, 3), dtype=int); corner[head] = HT[tid[head]]; cl = ln[corner]; cl[~head] = 0.0; mx = cl.max(axis=2)
for lab, m in (('a step not 0 at one corner or more', mx > 0), ('a step not 0 at all three corners', (cl > 0).all(axis=2) & head), ('a step of 0.1 or more at a corner', mx >= 0.1), ('a step of 0.3 or more at a corner', mx >= 0.3)):
    ys, xs = np.where(m)
    out('PX THAT CARRY IT (%s): %d on the screen: %d in the block, %d out of it%s' % (lab, int(m.sum()), int((m & blk).sum()), int((m & ~blk).sum()),
        ('; they span screen x %d..%d, y %d..%d' % (xs.min(), xs.max(), ys.min(), ys.max())) if len(xs) else ''))
any_ = mx > 0; cnt412 = 0
EDGE_ = EDGE
out('OUT OF THE BLOCK, the px that carry it, by side: left of it (screen x < %d) %d; right of it (x > %d) %d; over it (y < %d, x within) %d; under it (y > %d, x within) %d' % (
    X0, int((any_[:, :X0]).sum()), X1, int((any_[:, X1 + 1:]).sum()), Y0, int((any_[:Y0, X0:X1 + 1]).sum()), Y1, int((any_[Y1 + 1:, X0:X1 + 1]).sum())))
out('NOT READ: whether the page draws another thing in front of the head at a px; how far a px\' Lum moves. A count on files, not a draw. It meets nothing.')
out('SECONDS by the tool\'s own count: %.1f' % (time.time() - T_START))
out('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
done()
