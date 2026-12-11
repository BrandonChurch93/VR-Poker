#!/usr/bin/env python3
"""SCRATCH wp1_page.py <wr2's rough page log> <the make's rough page log>: beside, no bar (B6015 (1)): the page's rough rows, state by state, and the hold pit's lines."""
import sys, re
def rows(p):
    s = re.sub(r'\x1b\[[0-9;]*m', '', open(p).read()); out = []
    for l in s.split('\n'):
        m = re.match(r'\s*([✓×])\s+browser\s+(.*)', l)
        if m and ' rough' in m.group(2): out.append((m.group(1) == '✓', re.sub(r'\s+\d+ms$', '', m.group(2))[-150:]))
    return out, [l for l in s.split('\n') if l.startswith('[mouthhold] rough') and 'corner' in l]
(a, pa), (b, pb) = rows(sys.argv[1]), rows(sys.argv[2])
print('rows: wr2 %d, wp1 %d; names in the same order: %s' % (len(a), len(b), [x[1] for x in a] == [x[1] for x in b]))
for nm, r in (('wr2', a), ('wp1', b)): print('%s red %s green %s' % (nm, [i + 1 for i, x in enumerate(r) if not x[0]], [i + 1 for i, x in enumerate(r) if x[0]]))
print('PG: green on wr2 and red on wp1: %s' % [i + 1 for i, (x, y) in enumerate(zip(a, b)) if x[0] and not y[0]])
for nm, pl in (('wr2', pa), ('wp1', pb)):
    for l in pl: print('%s: %s' % (nm, re.sub(r'^.*the hold, ', '', l)[:260]))
