#!/usr/bin/env python3
# c164.py <base film> <page_c124.film.log> <page_c115.film.log> <page_c114.film.log> <page_c112.film.log> <print limit> <trial film> <page_c140.film.log>
# B6804 (3): numbers for the paper on the one draw (the felt share at nought against as it stands). By file and by sum.
# No draw, no make, no trace. Writes nothing. It meets nothing.
# It runs c160.py to the letter up to its line "pred = lambda" (c156's and c125's read, the control G1, the trial film's own
# normals with c124's weights, the rows at the 7 px and the 19 px). Then for each end and each film it prints the four cells:
#   as it stands: the page's own mean Lum (base: c124 "first"; trial: c140 "p3 block first"), MEASURED on the kept logs;
#   felt at nought, BY THE SUM: the page's Lum times (light without felt / light with felt) to the power 1/2.2, with the
#   felt at its most (hfShadow and the lamp's level at 1) and at half of its most. These two are a bound and a middle,
#   not a forecast of size: the page's felt can be smaller than half.
import sys
SRC0 = open('/tmp/l99/c160.py').read().split('\n')
a0 = [k for k, s in enumerate(SRC0) if s.startswith('import sys')][0]; b0 = [k for k, s in enumerate(SRC0) if s.startswith('pred = lambda')][0]
exec('\n'.join(SRC0[a0:b0]))
keep = [s for s in lines if s.startswith('CONTROL')]; lines.clear()
for s in keep: out(s[-120:])
out('THE FELT in the sum\'s unit: pi * 0.140 * the lamp colour\'s luma %.4f = %.4f at its most, times the share' % (YL, K))
def cell(sel, p, e, sh, f):
    v = [q[p] * (q[e] / (q[e] + f * K * q[sh]['share'])) ** (1 / 2.2) for q in sel]; return float(np.mean(v)), sum(1 for q, x in zip(sel, v) if q[p] - x >= 3)
for nm_, sel in (('+x END, 7 skin px', [q for q in res if q['x'] >= 256]), ('LOW END, 19 skin px', [q for q in res if q['x'] <= 142])):
    for fn, p, e, sh in (('BASE film', 'p0', 'E0', 'F0'), ('TRIAL film', 'p1', 'E1', 'F1')):
        m1, n1_ = cell(sel, p, e, sh, 1.0); m5, n5_ = cell(sel, p, e, sh, 0.5)
        out('%s, %s (%d px): as it stands, the page\'s mean %.1f Lum; felt at nought by the sum: %.1f with the felt at its most (%d px fall 3 Lum or more), %.1f with the felt at half (%d px); mean share %.4f; the sum\'s mean light without felt %.4f' % (
            nm_, fn, len(sel), np.mean([q[p] for q in sel]), m1, n1_, m5, n5_, np.mean([q[sh]['share'] for q in sel]), np.mean([q[e] for q in sel])))
out('WHAT THIS CANNOT SAY: the size on the page (hfShadow and the lamp\'s level are not read); the face is c124\'s weights; the lay is the base\'s. A sum by file: it meets nothing and moves no line of the NOT MET list.')
done()
