#!/usr/bin/env python3
# c109read.py <log>: reads c109's print line from a kept log and lays it out with tallies. Makes nothing, draws nothing.
import re, sys
from collections import Counter

line = None
for l in open(sys.argv[1], errors='replace'):
    if '[mouthpage SCRATCH c109] film' in l:
        line = l.rstrip('\n')
        break
if line is None:
    print('no c109 line in the log')
    sys.exit(1)
body = line.split('no bar (box x and y): ', 1)[1]
segs = body.split(' | ')
print('%d parts in the print' % len(segs))
for s in segs:
    head, _, rest = s.partition(': ')
    if s.startswith('the row at a lit cut') or s.startswith('draws under the mount') or 'the print failed' in s:
        print(s)
        continue
    print('== ' + head)
    if 'the edge of the dark' in head:
        rows = rest.split('; y ')
        first, last, names = Counter(), Counter(), Counter()
        for r in rows:
            m = re.search(r'the last dark px x \d+ as drawn (.+?) [\d.]+ mm, point (\d+); the first lit px x (\d+) \(([^,]+), Lum (\d+)\) as drawn (.+?) [\d.]+ mm, point (\d+)', r)
            if m:
                last[m.group(1)] += 1
                first[m.group(6)] += 1
                names[m.group(4)] += 1
        print('   rows of px: %d' % len(rows))
        print('   the last dark px as drawn: ' + ', '.join('%s %d' % kv for kv in last.most_common()))
        print('   the first lit px as drawn: ' + ', '.join('%s %d' % kv for kv in first.most_common()))
        print('   the first lit px by the parts\' picture: ' + ', '.join('%s %d' % kv for kv in names.most_common()))
        for k, r in enumerate(rows):
            print('     ' + ('' if k == 0 else 'y ') + r)
    elif 'px by px' in head:
        items = [t for t in rest.split('; ') if t]
        # a px's entry holds one '; next' inside it: join pairs back
        px, cur = [], ''
        for t in items:
            if re.match(r'^\d+,\d+ \(', t):
                if cur:
                    px.append(cur)
                cur = t
            else:
                cur += '; ' + t
        if cur:
            px.append(cur)
        tal = Counter()
        for p in px:
            m = re.search(r'\((skin|lower teeth), Lum \d+\): as drawn (.+?) [\d.]+ mm', p)
            if m:
                tal[(m.group(1), m.group(2))] += 1
        print('   %d px; by the parts\' name and the draw: ' % len(px) + ', '.join('%s as %s %d' % (k[0], k[1], v) for k, v in tal.most_common()))
        for p in px:
            print('     ' + p)
    elif 'row by row' in head:
        for r in rest.split('; y '):
            print('     ' + r)
    else:
        print('   ' + rest)
print("COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.")
