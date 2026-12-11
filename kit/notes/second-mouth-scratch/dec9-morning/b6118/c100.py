#!/usr/bin/env python3
"""SCRATCH c100.py: see c100.words.txt. By files alone (c98.py's reader, each px at four places, the page's outline rule B): on the base film, the kept trial film
and the tip's film, the outline's columns that hold no px a tooth covers whole. Reads three film files; writes nothing. No light, no draw, no bar."""
import io, contextlib, numpy as np
FILES = [("bcbbbe7c's film 1b847a62", '/tmp/s113/base.film.glb', 2379, 132), ('the kept trial film 7a0e61ff', '/tmp/l11/w13.film.glb', 2252, 126), ("the tip's film db9ba1f1", '/tmp/s113/tip/donnie-head.film.glb', 2718, 132)]
src = open('/tmp/l98/c98.py').read().split('\n'); cut = next(i for i, l in enumerate(src) if l.startswith('R = [(lab, read(glb), pg, pc)'))
G = {}
with contextlib.redirect_stdout(io.StringIO()): exec(compile('\n'.join(src[:cut]), 'c98.py', 'exec'), G)
for lab, glb, pg, pc in FILES:
    C = G['cols'](G['read'](glb), 2); s = sum(e - t + 1 for _, t, e, _, _ in C); ok = abs(s - pg) <= 30 and abs(len(C) - pc) <= 1
    none = [(x, t, e) for x, t, e, f, n in C if f > e]
    print('%s: outline page x %d to %d, %d columns, %d px (the page %d in %d). CHECK %s.' % (lab, C[0][0], C[-1][0], len(C), s, pg, pc, 'met' if ok else 'MISSED'))
    print('   columns whose outline holds no px a tooth covers whole: %d: %s' % (len(none), '; '.join('page x %d, y %d to %d, %d px' % (x, t, e, e - t + 1) for x, t, e in none) or 'none'))
