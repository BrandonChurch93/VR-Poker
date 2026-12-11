#!/usr/bin/env python3
"""SCRATCH e91.py: e92.py: e91.py over the whole row, see e92.words.txt. Reads three kept logs; writes nothing. No bar."""
import re
LOGS = (('bcbbbe7c 1.19', '/tmp/s95/page_read.film.log'), ('w11 1.11', '/tmp/l90/page_w11.film.log'), ('w13 1.07', '/tmp/l89/page_w13.film.log'), ("the tip's film", '/tmp/l99/page_t16.film.log'))
for name, p in LOGS:
    l = next(x for x in open(p, errors='replace') if x.startswith('[mouthpage] film lower edge by column'))
    m = re.search(r'from x (\d+), the last tooth px.s y in each column: ([0-9 ]+)', l); x0 = int(m.group(1)); y = [int(v) for v in m.group(2).split()]
    runs = []; i = 0
    while i < len(y):
        j = i
        while j + 1 < len(y) and y[j + 1] == y[i]: j += 1
        runs.append((x0 + i, x0 + j, y[i])); i = j + 1
    lows = [(k, r) for k, r in enumerate(runs) if 0 < k < len(runs) - 1 and runs[k - 1][2] < r[2] and runs[k + 1][2] < r[2]]
    print('%s: %d columns, x %d to %d; low points by the rule %d' % (name, len(y), x0, x0 + len(y) - 1, len(lows)))
    print('   y from x 132: %s' % ' '.join(str(v) for v in y[132 - x0:]))
    print('   level runs from x 132 (from-to at y): %s' % '; '.join('%d-%d at %d' % r for r in runs if r[1] >= 132))
    for k, r in lows:
        if r[1] >= 132: print('   low point x %d to %d at y %d: over its left neighbour by %d px, over its right neighbour by %d px' % (r[0], r[1], r[2], r[2] - runs[k - 1][2], r[2] - runs[k + 1][2]))
    near = [(r, r[2] - runs[k - 1][2], r[2] - runs[k + 1][2]) for k, r in enumerate(runs) if 0 < k < len(runs) - 1 and r[1] >= 132 and not (runs[k - 1][2] < r[2] and runs[k + 1][2] < r[2]) and (runs[k - 1][2] <= r[2] and runs[k + 1][2] <= r[2])]
    print('   level runs from x 132 that fail the rule by standing level with a neighbour of a different run: %s' % ('; '.join('%d-%d at %d (%+d, %+d)' % (r[0], r[1], r[2], a, b) for r, a, b in near) or 'none'))
