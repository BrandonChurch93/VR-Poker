#!/usr/bin/env python3
# c140.py <base film glb> <page_c124.film.log> <page_c115.film.log> <page_c114.film.log> <page_c112.film.log> <print limit> <row numbers, with commas>
# B6684 (4), by file and by the lay, before the draw: where on the page's still the named head rows stand (screen px by the
# c124 log's own matrices and weights; the trial's places are the base's row for row by c134), and whether each is in front
# there or behind another triangle. Writes nothing. It runs c125.py's first part (which runs c123.py's) as c132 does.
import sys, re
import numpy as np
SRC5 = open('/tmp/l99/c125.py').read().split('\n')
a5 = [k for k, s in enumerate(SRC5) if s.startswith('import sys, re')][0]; b5 = [k for k, s in enumerate(SRC5) if s.strip() == "# (2) the sum's score against the page"][0]
exec('\n'.join(SRC5[a5:b5]))
del lines[:]
rows = [int(v) for v in sys.argv[7].split(',')]; px = hd['px']; zz = D['head']['z']; said = []
for r in rows:
    x, y = float(px[r][0]), float(px[r][1]); f = front(x, y); st = 'no triangle there'
    if f is not None:
        z, nm, t, w = f
        if nm == 'head':
            i = [int(v) for v in tri[t]]; st = 'in front: %s, marks %s, %s' % ('a triangle of its own' if r in i else 'another head triangle', '/'.join(str(int(hd['part'][v])) for v in i), 'nearer than the row by %.4f of depth' % (float(zz[r]) - float(z)))
        else: st = 'in front: %s' % nm
    said.append('%d: screen %.1f, %.1f (box x %.0f); %s' % (r, x, y, x - 642, st))
out('THE ROWS ON THE STILL, by the lay: %s' % ' | '.join(said))
X = px[rows]; out('THEIR SPAN: screen x %.1f to %.1f, y %.1f to %.1f. Row 1\'s block is x 774 to 905, y 518 to 558; the mouth\'s box x 642 to 961, y 443 to 660' % (X[:, 0].min(), X[:, 0].max(), X[:, 1].min(), X[:, 1].max()))
done()
