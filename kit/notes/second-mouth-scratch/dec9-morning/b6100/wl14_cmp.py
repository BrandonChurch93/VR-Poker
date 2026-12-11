#!/usr/bin/env python3
"""SCRATCH wl14_cmp.py <base log> <trial log>: the rough page's 15 rows from vitest's own verbose lines, base beside trial, then the logs' own
number lines for the rows the forecast names (rough's own numbers: 1, 3, 4, 5 and 8, 6, 9 and 10, 12, 13), base then trial. Reads two logs; writes nothing. No bar."""
import re, sys
def rows(p):
    out = {}; tot = ''
    for l in open(p, errors='replace'):
        m = re.match(r'\s*(\S)\s+browser\s+tests/world\.donnie\.mouthpage\.test\.ts > (.*?)(\s+\d+ms)?\s*$', l)
        if m and m.group(1) in '✓×↓':
            t = m.group(2).split(' > ')[-1]
            if t.startswith('rough'): out[t[:150]] = {'✓': 'green', '×': 'RED', '↓': 'skipped'}[m.group(1)]
        if re.match(r'\s+Tests\s', l): tot = l.strip()
    return out, tot
KEYS = [('1', r"^Donnie rough, the page's still \(.*?\), laugh's peak, close: upper row", r'upper row .*?tallest run \d+ px'),
        ('3', r"^Donnie rough, the page's still \(.*?\), laugh's peak, close: the ends of his upper row", r'light, lum of 255.*?\(bars [0-9. and]+'),
        ('4', r'^\[mouthpage\] rough lower edge on', r'longest level run.*'),
        ('5 and 8', r"^\[mouthpage\] rough ends' height on", r'left [0-9.]+ px.*?of the middle\)?'),
        ('6', r'^\[mouthpage\] rough fall into the corners', r'light, lum of 255.*?\(bars [0-9. and]+\)'),
        ('teeth over lip, no bar on rough', r'^\[mouthpage\] rough teeth over lip', r'the upper teeth a mean Lum of [0-9.]+ over \d+ px, the lower lip [0-9.]+'),
        ('9 and 10', r'^\[mouthpage\] rough steps and points', r'inside the row.*?4 columns or fewer'),
        ('12', r'^\[mouthpage\] rough corners on', r'the row as lit.*?\(the copy 118'),
        ('13', r"^\[mouthpage\] rough outline's px outside", r'\d+ px in \d+ columns, of an outline of \d+ px in \d+ columns on x \d+ to \d+')]
def nums(p):
    out = {}; S = open(p, errors='replace').read().split('\n')
    for k, head, body in KEYS:
        for l in S:
            if re.match(head, l):
                m = re.search(body, l); out[k] = (m.group(0) if m else l[:260])[:300]; break
    out['assert'] = list(dict.fromkeys(l.strip()[:230] for l in S if 'AssertionError' in l))
    return out
a, ta = rows(sys.argv[1]); b, tb = rows(sys.argv[2]); na, nb = nums(sys.argv[1]), nums(sys.argv[2])
print('base : %s; rough rows read %d: green %d, RED %d' % (ta, len(a), sum(v == 'green' for v in a.values()), sum(v == 'RED' for v in a.values())))
print('trial: %s; rough rows read %d: green %d, RED %d' % (tb, len(b), sum(v == 'green' for v in b.values()), sum(v == 'RED' for v in b.values())))
for i, t in enumerate(a, 1): print('  row %2d %-7s -> %-8s %s%s' % (i, a[t], b.get(t, 'NOT READ'), 'DIFFERS  ' if a[t] != b.get(t) else '', t[:90]))
for t in b:
    if t not in a: print('  in the trial alone: %s %s' % (b[t], t[:110]))
for k, _, _ in KEYS: print('rows %s\n   base : %s\n   trial: %s' % (k, na.get(k, 'NOT IN THE LOG'), nb.get(k, 'NOT IN THE LOG')))
print('the failed rows\' own lines, base:'); [print('   ' + x) for x in na['assert']]
print('the failed rows\' own lines, trial:'); [print('   ' + x) for x in nb['assert']]
