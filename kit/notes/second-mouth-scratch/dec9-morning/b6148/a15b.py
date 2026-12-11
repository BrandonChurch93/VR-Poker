#!/usr/bin/env python3
"""SCRATCH a15b.py: see a15.words.txt, its a15b part. Runs a15.py's own reader with its print held back, then reads down the outline's run in the row's
two end columns: the places that hold upper teeth (of 4) and the gain of my ends paint. Writes nothing."""
import io, contextlib
G = {}
with contextlib.redirect_stdout(io.StringIO()): exec(compile(open('/tmp/l99/a15.py').read(), 'a15.py', 'exec'), G)
nU, bx, px_read = G['nU'], G['bx'], G['px_read']
for x, y0, y1 in ((774, 535, 545), (905, 534, 549)):
    o, full, gl = [], 0, []
    for y in range(y0, y1 + 1):
        n = int(nU[y - bx[1], x - bx[0]]); k, gs, _ = px_read(x, y); full += n == 4; gl += gs; o.append('y %d: %d of 4%s' % (y, n, ', gain %.3f to %.3f' % (min(gs), max(gs)) if gs else ''))
    print("PAGE x %d, the outline's run y %d to %d (%d px): %s." % (x, y0, y1, y1 - y0 + 1, '; '.join(o)))
    print('   px that are upper teeth at all 4 places: %d of %d; gain over all places read %.3f to %.3f.' % (full, y1 - y0 + 1, min(gl), max(gl)))
