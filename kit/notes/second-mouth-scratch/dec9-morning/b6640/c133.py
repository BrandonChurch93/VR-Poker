#!/usr/bin/env python3
# c133.py <the same seven arguments as c132.py>
# B6640 (2) (c), one more read by file after c132's print: no draw, no fit, no build. Writes nothing. See c133.words.txt.
# c132 found no scratch step at any of row 1's 26 skin px, and no px there whose three points all have a scratch row at
# the same rest place. A carry by rest place cannot follow a point my fit moved; my fit carries a step by the row, not by
# the place. So this tool asks a thing that holds under either carry: how far, at rest, each of those px's points stands
# from the nearest scratch row that takes a step at the hold, and from the nearest scratch row at all.
# It runs c132.py's own lines down to its first group print, drops those prints, and adds its own.
import sys
import numpy as np
S2 = open('/tmp/l99/c132.py').read().split('\n')
a2 = [k for k, s in enumerate(S2) if s.startswith('import sys, re')][0]; b2 = [k for k, s in enumerate(S2) if s.startswith("group('ROW 1")][0]
exec('\n'.join(S2[a2:b2]))
del lines[:]
tS = cKDTree(PS[stepped]); dAll, jAll = tree.query(P0); dStep, _ = tS.query(P0)
def pts_of(bx, y):
    f = front(bx + 642 + 0.5, y + 0.5)
    if f is None or f[1] != 'head': return []
    return [int(v) for v in tri[f[2]]]
def said(nm, pxs):
    I = sorted(set(v for p in pxs for v in pts_of(*p)))
    if not I: out('%s: no head point' % nm); return
    I = np.array(I); h = ok[I]; sk = part[I] == 0
    out('%s: %d px on %d different points of the base. Points with a scratch row at the same rest place %d; with none %d (marked skin %d, my piece\'s parts %d). To the nearest scratch row at all, in mm at rest: least %.2f, mean %.2f, most %.2f. To the nearest scratch row that takes a step at the hold: least %.2f, mean %.2f, most %.2f mm. Points within 1 mm of such a row %d, within 3 mm %d. Points whose nearest scratch row takes a step %d' % (
        nm, len(pxs), len(I), int(h.sum()), int((~h).sum()), int(((~h) & sk).sum()), int(((~h) & ~sk).sum()), dAll[I].min() * 1000, dAll[I].mean() * 1000, dAll[I].max() * 1000,
        dStep[I].min() * 1000, dStep[I].mean() * 1000, dStep[I].max() * 1000, int((dStep[I] <= 0.001).sum()), int((dStep[I] <= 0.003).sum()), int(stepped[jAll[I]].sum())))
said('ROW 1\'S LOW END, 19 skin px', [p for p in skinpx if p[0] <= 142])
said('ROW 1\'S +x END, 7 skin px', [p for p in skinpx if p[0] >= 256])
said('THE NEWLY DARK COLUMNS %s' % newc, newpx)
nh = (~ok) & (part == 0)
out('THE BASE\'S %d MARKED SKIN ROWS WITH NO SCRATCH ROW AT THE SAME REST PLACE: to the nearest scratch row least %.2f, mean %.2f, most %.2f mm; rows whose nearest scratch row takes a step at the hold %d; rows within 1 mm of a row that takes a step %d' % (
    int(nh.sum()), dAll[nh].min() * 1000, dAll[nh].mean() * 1000, dAll[nh].max() * 1000, int(stepped[jAll[nh]].sum()), int((dStep[nh] <= 0.001).sum())))
bx0 = np.array([float(v) for v in ('-0.048', '-0.116', '-0.005')]); bx1 = np.array([float(v) for v in ('0.048', '-0.066', '0.045')])
Sp = PS[stepped]
out('WHERE THE SCRATCH ROWS THAT TAKE A STEP AT THE HOLD STAND, at rest, in mm: x %.1f to %.1f, y %.1f to %.1f, z %.1f to %.1f (%d rows). Row 1\'s 26 skin px by c112\'s print stand at: x %.1f to %.1f, y %.1f to %.1f, z %.1f to %.1f (the page\'s world, not the file\'s; said for the reader, not compared)' % (
    Sp[:, 0].min() * 1000, Sp[:, 0].max() * 1000, Sp[:, 1].min() * 1000, Sp[:, 1].max() * 1000, Sp[:, 2].min() * 1000, Sp[:, 2].max() * 1000, len(Sp),
    min(c112[p]['at'][0] for p in skinpx) * 1000, max(c112[p]['at'][0] for p in skinpx) * 1000, min(c112[p]['at'][1] for p in skinpx) * 1000, max(c112[p]['at'][1] for p in skinpx) * 1000,
    min(c112[p]['at'][2] for p in skinpx) * 1000, max(c112[p]['at'][2] for p in skinpx) * 1000))
done()
