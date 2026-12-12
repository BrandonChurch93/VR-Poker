#!/usr/bin/env python3
# c142.py <the same nine arguments as c139.py>
# B6684 (5), by file. No draw, no make. Writes nothing.
# (i) How far each loop row stands, at rest, from the input row it copies (found as in c139: the nearest input row with the
#     same NORMAL step in every shape): the least, the largest, how many over 2 mm, for the 75 rows that stand at a skin
#     row's place, and apart for those of them that do not stand at their input row's own place.
# (ii) For the 6 rows that stand at no skin row's place: the step from the input row to the loop row as three numbers in mm,
#     its length, and its angle with the file's -z (back) and with the input row's stored normal turned about (inward).
#     The code's side of the trace (which line of fit_mouth.py uses rings.backMm and how) is read by c118.py, not here.
# It runs c139.py's own lines down to its count prints, drops their prints, adds its own.
import sys
SC9 = open('/tmp/l99/c139.py').read().split('\n')
a9 = [k for k, s in enumerate(SC9) if s.strip() == 'import sys'][0]; b9 = [k for k, s in enumerate(SC9) if s.startswith('def cnt(R)')][0]
exec('\n'.join(SC9[a9:b9]))
del lines[:]
A = [r for r, l in zip(res, lone) if not l]; B = [r for r, l in zip(res, lone) if l]
def span(R, nm):
    if not R: return '%s: none' % nm
    mm = np.array([r['mm'] for r in R])
    return '%s: %d rows; the least %.3f mm, the largest %.3f mm, the mean %.3f mm; over 2 mm: %d; at 2.000 mm (to 0.001): %d; under 0.001 mm: %d; rows with more than one input row of the same step: %d; rows with none: %d' % (
        nm, len(R), mm.min(), mm.max(), mm.mean(), int((mm > 2.0005).sum()), int((np.abs(mm - 2.0) <= 0.001).sum()), int((mm <= 0.001).sum()), sum(1 for r in R if r['n'] > 1), sum(1 for r in R if r['n'] == 0))
out('(i) FROM THE LOOP ROW TO THE INPUT ROW IT COPIES, at rest. ' + span(A, 'The 75 at a skin row\'s place'))
out('(i) ' + span([r for r in A if r['mm'] > 0.001], 'Of the 75, those not at their input row\'s own place'))
out('(i) ' + span(B, 'The 6 at no skin row\'s place'))
mmA = np.array([r['mm'] for r in A]); hist = np.histogram(mmA, bins=[0, 0.001, 0.25, 0.5, 1.0, 1.5, 2.0005, 3.0, 5.0, 1000])[0]
out('(i) THE 75 BY DISTANCE, mm: under 0.001: %d; to 0.25: %d; to 0.5: %d; to 1: %d; to 1.5: %d; to 2: %d; to 3: %d; to 5: %d; over 5: %d' % tuple(int(v) for v in hist))
NIr = acc2(pi['attributes']['NORMAL']); said = []
for r in B:
    v = (P0[r['row']] - PI[r['j']]) * 1000; ln = float(np.linalg.norm(v)); nrm = NIr[r['j']]; nl = float(np.linalg.norm(nrm))
    az = float(np.degrees(np.arccos(np.clip(v @ np.array([0, 0, -1.0]) / max(ln, 1e-30), -1, 1))))
    an = float(np.degrees(np.arccos(np.clip(v @ (-nrm) / max(ln * nl, 1e-30), -1, 1)))) if nl > 1e-6 else float('nan')
    said.append('%d from input row %d: %.3f %.3f %.3f mm, length %.3f; with -z %.1f deg; with the input row\'s normal turned about %.1f deg' % (r['row'], r['j'], v[0], v[1], v[2], ln, az, an))
out('(ii) THE 6 ROWS\' STEP FROM THE INPUT ROW: ' + ' | '.join(said))
done()
