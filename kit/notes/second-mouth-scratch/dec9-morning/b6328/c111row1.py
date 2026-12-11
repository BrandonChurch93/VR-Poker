#!/usr/bin/env python3
# c111row1.py <log>: a read at rest of the log's own c102 print (row 1's dark px over the tooth tops, px by px). For each
# column: its px, the parts' picture's name by the page's code (R over 200 = 4, G over 127 = 2, B over 127 = 1), whether
# the px stands inside the outline (the outline picture over Lum 127), Lum as lit, Lum with the paint alone, the paint's
# three channels, and the share lit over paint. Then the groups. Draws nothing, makes nothing, moves no bar.
import re, sys
NM = ['none', 'hollow', 'gums', 'lower teeth', 'tongue', 'another draw', 'upper teeth', 'skin']
log = open(sys.argv[1], errors='replace').read().split('\n')
ln = [l for l in log if '[mouthpage SCRATCH c102] film' in l][0]
px = re.findall(r'(\d+),(\d+): parts (\d+) (\d+) (\d+); outline (\d+); lit (\d+); paint (\d+) \((\d+) (\d+) (\d+)\)', ln)
print('px read: %d' % len(px))
X0, Y0 = 642, 443
cols = {}
for p in px: cols.setdefault(int(p[0]), []).append(p)
def name(p): return NM[(4 if int(p[2]) > 200 else 0) + (2 if int(p[3]) > 127 else 0) + (1 if int(p[4]) > 127 else 0)]
for x in sorted(cols):
    g = sorted(cols[x], key=lambda p: int(p[1]))
    print('x %d (box %d): %d px, y %d to %d (box %d to %d); %s' % (x, x - X0, len(g), int(g[0][1]), int(g[-1][1]), int(g[0][1]) - Y0, int(g[-1][1]) - Y0,
          '; '.join('%s, %s the outline, lit %s, paint %s (%s %s %s), share %.2f' % (name(p), 'in' if int(p[5]) > 127 else 'out of', p[6], p[7], p[8], p[9], p[10], int(p[6]) / max(1, int(p[7]))) for p in g)))
def grp(label, sel):
    g = [p for p in px if sel(int(p[0]))]
    if not g: print('%s: none' % label); return
    lit = [int(p[6]) for p in g]; pa = [int(p[7]) for p in g]; sh = [int(p[6]) / max(1, int(p[7])) for p in g]
    lip = sum(1 for p in g if int(p[8]) > 200 and int(p[9]) < 140)
    nm = {}
    for p in g: nm[name(p)] = nm.get(name(p), 0) + 1
    print('%s: %d px in %d columns; by the parts\' name: %s; inside the outline: %d; lit %d to %d; paint alone %d to %d; share lit over paint %.2f to %.2f; paint R over 200 and G under 140: %d; px that a Lum of 70 as lit would want: lit times %.2f to %.2f' % (
        label, len(g), len({p[0] for p in g}), ', '.join('%s %d' % kv for kv in sorted(nm.items())), sum(1 for p in g if int(p[5]) > 127), min(lit), max(lit), min(pa), max(pa), min(sh), max(sh), lip, 70 / max(lit), 70 / min(lit)))
xs = sorted(cols); first, last = 774, 905
grp('A, the row\'s first column (x %d)' % first, lambda x: x == first)
grp('B, the left end beside it (x %d to %d)' % (first + 1, first + 20), lambda x: first < x <= first + 20)
grp('M, the middle (x %d to %d)' % (first + 21, last - 21), lambda x: first + 20 < x < last - 20)
grp('C, the right end (x %d to %d)' % (last - 20, last - 1), lambda x: last - 20 <= x < last)
grp('D, the row\'s last column (x %d)' % last, lambda x: x == last)
print("COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.")
