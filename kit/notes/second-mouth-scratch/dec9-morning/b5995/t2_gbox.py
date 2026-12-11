#!/usr/bin/env python3
"""SCRATCH t2_gbox.py <x0,y0,x1,y1> <t2_g.py's own arguments>: t2_g.py as it lies (tools faa08aa6), run with the still's box given by hand in place of
its spoken box 642,443 to 962,661. A read by files of where the px that differ between two stills lie (ON SKIN, on the rim, no skin) at another frame
or another eye; no bar is read by it (bar (g) is the spoken frame's alone). Its line "near, the spoken eye" then names the record's own eye."""
import os, sys
box = tuple(int(v) for v in sys.argv[1].split(',')); g = '/tmp/l17/b5995/t2_g.py'; src = open(g).read()
assert src.count('box = (642, 443, 962, 661)') == 1; src = src.replace('box = (642, 443, 962, 661)', 'box = %r' % (box,)).replace("print('BAR (g)", "print('no bar here; by (g)'s words it would read"); sys.argv = [g] + sys.argv[2:]
exec(compile(src, g, 'exec'), {'__name__': '__main__', '__file__': g})
