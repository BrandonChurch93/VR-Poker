#!/usr/bin/env python3
# c141.py <base film glb> <page_c124.film.log> <page_c115.film.log> <page_c114.film.log> <page_c112.film.log> <print limit> <page_c140.film.log>
# B6684 (4), after the draw: a read of the trial's still as the probe printed it. No draw. Writes nothing.
# It runs c125.py's first part and its row-1 rule to the letter (the column runs of the tooth tops come from c115's print of
# the base, as in c125; the trial's places are the base's row for row by c134), then reads the two blocks of the new log:
# "p3 block first" (x 774..905, y 518..558) and "p3 block loop x0 x1 y0 y1". Lum by c125's weights (0.2126, 0.7152, 0.0722).
# Printed: row 1 by the rule on the base's first still (c124's log) and on the trial's; the dark columns of each; the low end
# and the +x end px by px counts; the loop's box. The check: the trial's count against the row's own print in the new log.
import sys, re
import numpy as np
NEW = sys.argv[7]
SRC5 = open('/tmp/l99/c125.py').read().split('\n')
a5 = [k for k, s in enumerate(SRC5) if s.startswith('import sys, re')][0]; b5 = [k for k, s in enumerate(SRC5) if s.strip() == "# (2) the sum's score against the page"][0]
exec('\n'.join(SRC5[a5:b5]))
a6 = [k for k, s in enumerate(SRC5) if s.startswith('run = {}')][0]; b6 = [k for k, s in enumerate(SRC5) if s.startswith("r0 = row1('first')")][0]
exec('\n'.join(SRC5[a6:b6]))
del lines[:]
nl = open(NEW, errors='replace').read().split('\n'); pr2 = [s.split('] film probe ', 1)[1].strip() for s in nl if 'SCRATCH c120] film probe ' in s]
got = [s.split(':')[0][:40] for s in pr2]
out('THE PROBE\'S LINES in the new log: %d (%s); "p3 no still" %d; a line that says a lamp was set %d' % (len(pr2), '; '.join(got), sum(1 for s in pr2 if s.startswith('p3 no still')), sum(1 for s in pr2 if s.startswith('p3 lamp:') or s.startswith('p3 still'))))
own = [s for s in nl if 'dark px over the tooth tops' in s]
out('THE ROW\'S OWN PRINT in the new log: %s' % (own[0].strip()[:150] if own else 'none found (the row passed or did not run)'))
mb = [re.match(r'^p3 block first: ([0-9a-f]+)$', s) for s in pr2]; mb = [m for m in mb if m]
if not mb or len(mb[0].group(1)) != BW * BH * 6: out('NO BLOCK OF THE FIRST STILL in the new log; nothing more is read'); done(); sys.exit(0)
h = mb[0].group(1); blk['trial'] = np.array([int(h[k:k + 2], 16) for k in range(0, len(h), 2)], dtype=float).reshape(BH, BW, 3) @ W709
rB = row1('first'); rT = row1('trial')
def tot(r): return sum(len(v[1]) for v in r.values()), sum(1 for v in r.values() if v[1]), max([len(v[1]) for v in r.values()] + [0])
cb = {bx: len(v[1]) for bx, v in rB.items() if v[1]}; ct = {bx: len(v[1]) for bx, v in rT.items() if v[1]}
out('ROW 1 BY THE RULE ON THE BLOCKS: the base (c124\'s first still) %d px in %d columns, tallest %d; the trial %d px in %d columns, tallest %d. The check against the row\'s own print (19 in 7 said by the first trial draw): %s' % (tot(rB) + tot(rT) + ('HELD' if own and re.search(r'in %d of 132 columns' % tot(rT)[1], own[0]) and re.search(r'expected %d to' % tot(rT)[0], own[0]) else 'MISSED',)))
out('DARK COLUMNS, box x:px. The base: %s. The trial: %s. Dark on the base alone: %s. Dark on the trial alone: %s' % (
    ' '.join('%d:%d' % (k, cb[k]) for k in sorted(cb)), ' '.join('%d:%d' % (k, ct[k]) for k in sorted(ct)), ' '.join(str(k) for k in sorted(cb) if k not in ct) or 'none', ' '.join(str(k) for k in sorted(ct) if k not in cb) or 'none'))
def lum_at(pxs, nm): return [L(nm, x, y) for x, y in pxs]
for nm, pxs in (('THE LOW END\'S DARK PX OF THE BASE (columns 134 to 142)', [(bx, y) for bx in sorted(rB) if 134 <= bx <= 142 for y in rB[bx][1]]), ('THE +x END\'S DARK PX OF THE BASE (columns 256 and over)', [(bx, y) for bx in sorted(rB) if bx >= 256 for y in rB[bx][1]]),
                ('THE DARK PX OF THE BASE AT COLUMN 132', [(132, y) for y in rB.get(132, (0, []))[1]])):
    if not pxs: out('%s: none' % nm); continue
    a = lum_at(pxs, 'first'); b = lum_at(pxs, 'trial')
    out('%s: %d px; Lum in the mean, base %.1f, trial %.1f; on the trial under 70: %d, 70 or over: %d; lighter by 3 or more %d, darker by 3 or more %d' % (nm, len(pxs), np.mean(a), np.mean(b), sum(1 for v in b if v < 70), sum(1 for v in b if v >= 70), sum(1 for u, v in zip(a, b) if v - u >= 3), sum(1 for u, v in zip(a, b) if v - u <= -3)))
d = blk['trial'] - blk['first']
out('THE WHOLE BLOCK (5,412 px), the trial against the base\'s first still: px that differ by 3 Lum or more %d (lighter %d, darker %d); mean Lum base %.2f, trial %.2f' % (int((np.abs(d) >= 3).sum()), int((d >= 3).sum()), int((d <= -3).sum()), blk['first'].mean(), blk['trial'].mean()))
ml = [re.match(r'^p3 block loop (\d+) (\d+) (\d+) (\d+): ([0-9a-f]+)$', s) for s in pr2]; ml = [m for m in ml if m]
if ml:
    x0, x1, y0, y1 = [int(ml[0].group(k)) for k in (1, 2, 3, 4)]; h = ml[0].group(5); w = x1 - x0 + 1; hh = y1 - y0 + 1
    if len(h) == w * hh * 6:
        RGB = np.array([int(h[k:k + 2], 16) for k in range(0, len(h), 2)], dtype=float).reshape(hh, w, 3); LB = RGB @ W709
        sub = LB[533 - y0:541 - y0 + 1, 755 - x0:761 - x0 + 1]
        out('THE LOOP\'S BOX x %d..%d, y %d..%d (%d px): under Lum 70: %d px; the least %.0f, the mean %.1f. In x 755..761, y 533..541 (63 px): under 70: %d; under 90: %d; the least %.0f, the mean %.1f, the most %.0f' % (
            x0, x1, y0, y1, w * hh, int((LB < 70).sum()), LB.min(), LB.mean(), int((sub < 70).sum()), int((sub < 90).sum()), sub.min(), sub.mean(), sub.max()))
        out('LUM, x 751..765 across, y 531..543 down, one group a line of px: %s' % ' / '.join('%d: %s' % (y, ' '.join('%d' % round(LB[y - y0, x - x0]) for x in range(751, 766))) for y in range(531, 544)))
        out('RGB AT THE 6 ROWS\' PX (x,y: r g b): %s' % '; '.join('%d,%d: %d %d %d' % (x, y, RGB[y - y0, x - x0, 0], RGB[y - y0, x - x0, 1], RGB[y - y0, x - x0, 2]) for x, y in ((757, 537), (758, 538), (758, 537), (758, 536), (758, 535), (759, 536))))
    else: out('THE LOOP\'S BLOCK has %d letters, not %d; not read' % (len(h), w * hh * 6))
else: out('NO BLOCK OF THE LOOP\'S BOX in the new log')
done()
