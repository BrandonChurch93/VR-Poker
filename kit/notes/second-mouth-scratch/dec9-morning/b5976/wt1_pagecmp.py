#!/usr/bin/env python3
"""SCRATCH wt1_pagecmp.py <base log> <trial log>: bars (a) and (c) of the trial wt1 (B5976 (4c)). The film page's rows one by one from
vitest's own verbose lines (a tick, a cross or a down arrow, then the row's title): each row's state in both logs, the rows whose state
differs, the totals line, and the lines of numbers the bars name (the teeth over the lip, the dark px of row 1, the hold's corners)."""
import re, sys
def rows(p):
    out = {}; tot = ''; nums = []
    for l in open(p, errors='replace'):
        m = re.match(r'\s*(\S)\s+browser\s+tests/world\.donnie\.mouthpage\.test\.ts > (.*?)(\s+\d+ms)?\s*$', l)
        if m and m.group(1) in '✓×↓':
            t = m.group(2).split(' > ')[-1]
            if t.startswith('film'): out[t[:150]] = {'✓': 'green', '×': 'RED', '↓': 'skipped'}[m.group(1)]
        if re.match(r'\s+Tests\s', l): tot = l.strip()
        if l.startswith('[mouthpage] film teeth over lip') or l.startswith("[mouthpage] film lip's fall"): nums.append(l.strip()[:330])
        if 'AssertionError' in l: nums.append(l.strip()[:330])
    return out, tot, nums
a, ta, na = rows(sys.argv[1]); b, tb, nb = rows(sys.argv[2])
print('base : %s; film rows read %d: green %d, RED %d' % (ta, len(a), sum(v == 'green' for v in a.values()), sum(v == 'RED' for v in a.values())))
print('trial: %s; film rows read %d: green %d, RED %d' % (tb, len(b), sum(v == 'green' for v in b.values()), sum(v == 'RED' for v in b.values())))
for i, t in enumerate(a, 1):
    print('  row %2d %-7s -> %-7s %s%s' % (i, a[t], b.get(t, 'NOT READ'), 'DIFFERS  ' if a[t] != b.get(t) else '', t[:110]))
for t in b:
    if t not in a: print('  in the trial alone: %s %s' % (b[t], t[:110]))
print('base, the numbers:'); [print('   ' + x) for x in dict.fromkeys(na)]
print('trial, the numbers:'); [print('   ' + x) for x in dict.fromkeys(nb)]
