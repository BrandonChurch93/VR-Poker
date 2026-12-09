#!/usr/bin/env python3
"""SCRATCH farcmp.py <far log> [<far log> ...]: the far film rows of tests/world.donnie.fardots, read from each run's own log into numbers by tick
(the piece's px, the opening's px, px by teeth colours, by clause (b), by clause (c) the slit, dots; clause (b)'s own row; the piece before the skin),
and the rows' marks; printed side by side, then every number that differs from the first log's. Reads logs alone, draws nothing."""
import re, sys
def read(p):
    t = open(p, errors='replace').read(); d = {}; d['head'] = (re.search(r'\[fardots\] film, [^\n;]*?sha256 (\w+)', t) or [None, '?'])[1]
    for m in re.finditer(r'\[fardots\] film, [^\n;]*?sha256 \w+; tick (\d+), line [^\n]*?samples as shipped[^\n]*?the piece shows at (\d+) px in pieces of ([\d, ]+); the opening (\d+) px, of it by teeth colours (\d+) px in (\d+) pieces and by clause \(b\)[^\n]*?, (\d+) px in (\d+) pieces and by clause \(c\), the slit, (\d+) px in (\d+) pieces; dots (\d+)', t):
        g = m.groups(); d[('page', int(g[0]))] = dict(piece=int(g[1]), pieces=g[2].strip(), opening=int(g[3]), teethPx=int(g[4]), bPx=int(g[6]), slitPx=int(g[8]), dots=int(g[10]))
    for m in re.finditer(r'\[fardots\] film, [^\n;]*?sha256 \w+; tick (\d+), line [^:\n]*: clause \(b\) takes (\d+) px in pieces of ([^;\n]*?)(?:, at px ([\d, ]+))?; the piece shows', t):
        d[('b', int(m[1]))] = dict(px=int(m[2]), pieces=m[3].strip(), at=(m[4] or '').strip())
    for m in re.finditer(r'\[beforeskin\] film, [^\n;]*?sha256 \w+; tick (\d+), line [^:\n]*: of (\d+) px where the piece shows, the piece before the skin\'s front at (\d+) \(near, the skin under 50 mm behind, (\d+) px; far, 50 mm or farther, (\d+) px, no bar; a skin\'s back between at (\d+)', t):
        d[('skin', int(m[1]))] = dict(shows=int(m[2]), before=int(m[3]), near=int(m[4]), far=int(m[5]), backBetween=int(m[6]))
    marks = {}
    for m in re.finditer(r'^ ([✓×↓])  browser  tests/world\.donnie\.fardots\.test\.ts > (.*)$', t, re.M):
        s = m[2]; k = re.search(r'(film|rough), tick (\d+)', s)
        if not k or k[1] != 'film': continue
        grp = 'expected-fail (b) 125' if 'EXPECTED FAILURE' in s else 'clause (b)' if 'on film clause (b)' in s else 'before the skin' if 'no triangle' in s else 'dots and slit'
        marks[(grp, int(k[2]))] = {'✓': 'green', '×': 'red', '↓': 'skipped'}[m[1]]
    d['marks'] = marks; d['tests'] = (re.search(r'^ +Tests +(.*)$', t, re.M) or [None, '?'])[1]; d['dur'] = (re.search(r'Duration +([\d.]+s)', t) or [None, '?'])[1]
    d['fails'] = [re.sub(r'\s+', ' ', x)[:150] for x in re.findall(r'^AssertionError: ([^\n]*)', t, re.M)]
    return d
L = [read(p) for p in sys.argv[1:]]; names = [p.split('/')[-1] for p in sys.argv[1:]]
for n, d in zip(names, L): print(f'{n}: head {d["head"]}; Tests {d["tests"]}; {d["dur"]}')
keys = sorted({k for d in L for k in d if isinstance(k, tuple)}, key=lambda k: (['page', 'b', 'skin'].index(k[0]), k[1])); worse = []
for k in keys:
    print(f'{k[0]} tick {k[1]}:')
    for n, d in zip(names, L): print(f'   {n}: {d.get(k)}')
    a = L[0].get(k) or {}
    for n, d in zip(names[1:], L[1:]):
        if d.get(k) is None or not a: worse.append(f'{k[0]} tick {k[1]}: NOT READ in {n if d.get(k) is None else names[0]}')
        for f, v in (d.get(k) or {}).items():
            if v != a.get(f): worse.append(f'{k[0]} tick {k[1]} {f}: {names[0]} {a.get(f)} -> {n} {v}')
print('marks (film rows):')
for k in sorted({k for d in L for k in d['marks']}): print(f'   {k[0]}, tick {k[1]}: ' + '; '.join(f'{n} {d["marks"].get(k)}' for n, d in zip(names, L)))
print('numbers that differ from the first log:'); print('\n'.join('   ' + w for w in worse) or '   none')
for n, d in zip(names, L):
    print(f'assertions, {n}:'); [print('   ' + f) for f in d['fails']]
