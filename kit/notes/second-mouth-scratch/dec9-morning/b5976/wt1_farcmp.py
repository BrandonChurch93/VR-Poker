#!/usr/bin/env python3
"""SCRATCH wt1_farcmp.py <base log> <trial log>: bar (d) of the trial wt1 (B5976 (4c)). The far dots film rows one by one from vitest's own
verbose lines, and every line of numbers the test prints ([fardots] lines and the rows' own failure lines), the head file's name and
hash taken out of each: how many of the trial's lines stand word for word in the base's log, and each that does not."""
import re, sys
def rd(p):
    rows = {}; nums = []; tot = ''
    for l in open(p, errors='replace'):
        l = re.sub(r'\x1b\[[0-9;]*m', '', l)
        m = re.match(r'\s*(\S)\s+browser\s+tests/world\.donnie\.fardots\.test\.ts > (.*?)(\s+\d+ms)?\s*$', l)
        if m and m.group(1) in '✓×↓': rows[m.group(2).split(' > ')[-1][:140]] = m.group(1)
        if 'AssertionError' in l or l.startswith('[fardots]'): nums.append(re.sub(r'\S+\.glb sha256 [0-9a-f]{8}', '<file>', l.strip()))
        if re.match(r'\s+Tests\s', l): tot = l.strip()
    return rows, list(dict.fromkeys(nums)), tot
a, na, ta = rd(sys.argv[1]); b, nb, tb = rd(sys.argv[2])
print('base : %s; rows read %d' % (ta, len(a))); print('trial: %s; rows read %d' % (tb, len(b)))
d = [(t, a[t], b.get(t)) for t in a if a[t] != b.get(t)] + [(t, None, b[t]) for t in b if t not in a]
print('rows whose state differs: %d' % len(d)); [print('   %s -> %s  %s' % (x[1], x[2], x[0])) for x in d]
print('lines of numbers: base %d, trial %d; trial lines word for word in the base\'s: %d' % (len(na), len(nb), sum(x in na for x in nb)))
for x in nb:
    if x not in na: print('   TRIAL ALONE: ' + x[:500])
for x in na:
    if x not in nb: print('   BASE ALONE: ' + x[:500])
for x in nb:
    m = re.search(r'tick (\d+).*?the opening (\d+) px, of it by teeth colours (\d+) px.*?clause \(b\)[^,]*, within 1 px of the lips\' line, (\d+) px.*?the slit, (\d+) px.*?dots (\d+)', x)
    if m: print('   trial tick %s: opening %s px, teeth colours %s, clause (b) %s, slit %s, dots %s' % m.groups())
    m = re.search(r'tick (\d+).*?(near class[^;.]*)', x)
    if m: print('   trial tick %s: %s' % (m.group(1), m.group(2)[:160]))
