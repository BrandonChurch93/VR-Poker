#!/usr/bin/env python3
"""SCRATCH farlog.py <far-dots log>: reads the [beforeskin] and [fardots] lines of a kept log of tests/world.donnie.fardots.test.ts
(rough) and prints, per tick, the px of the near class by the triangle the log names for each, and the dots' places. Nothing is written."""
import re, sys
s = re.sub(r'\x1b\[[0-9;]*m', '', open(sys.argv[1]).read())
sl = {11799, 11811, 11812, 11817, 11835, 11836, 11837}   # the seven slivers of the band by t2_band.py on 695d329a and 6d6ee6fb
for ln in s.split('\n'):
    if ln.startswith('[beforeskin] '):
        tick = re.search(r'tick (\d+)', ln).group(1); head = re.search(r'sha256 (\w+)', ln).group(1)
        m = re.findall(r'(\d+),(\d+) \(triangle (\d+), parts ([\d ]+), the skin ([\d.]+) mm behind, its triangle (\d+)(, a back between)?', ln)
        n = re.search(r"the piece before the skin's front at (\d+) \(near, the skin under 50 mm behind, (\d+) px", ln); by = {}
        for x, y, t, parts, mm, st, bb in m: by.setdefault(int(t), []).append((int(x), int(y), float(mm)))
        print("%s %s, tick %s: before the skin's front %s px, near class %s px; px named in the line %d" % (ln.split()[1].strip(','), head, tick, n.group(1), n.group(2), len(m)))
        for t in sorted(by):
            v = by[t]; print('   triangle %d (%s): %d px, x %d to %d, y %d to %d, the skin %.2f to %.2f mm behind' % (t, ('a sliver of the band by t2_band.py' if t in sl else 'not among the seven slivers') if ln.split()[1].startswith('rough') else 'film', len(v), min(a for a, _, _ in v), max(a for a, _, _ in v), min(b for _, b, _ in v), max(b for _, b, _ in v), min(c for *_, c in v), max(c for *_, c in v)))
    if ln.startswith('[fardots] ') and 'as shipped' in ln:
        tick = re.search(r'tick (\d+)', ln).group(1); d = re.search(r'dots (\d+): (.*?)(; by the first rule|$)', ln)
        pts = re.findall(r'(\d+),(\d+) \((\d+),(\d+),(\d+) against', d.group(2)) if d else []
        print('%s tick %s: dots %s at %s' % (ln.split()[1].strip(','), tick, d.group(1) if d else '?', ' '.join('%s,%s' % (a, b) for a, b, *_ in pts)))
