#!/usr/bin/env python3
# c110pts.py <log>: a read at rest of c110's pushed column line. For each cut it prints the low points of the outline's
# lower edge (rows 10 and 11's own rule, taken letter for letter from c103rows.py's edge()): each low point's box x, its
# width in columns, its end y, and whether row 11 counts it as a point (4 columns or fewer, off the outer 8 in 100).
# Then, cut against the cut before, the columns whose end moved. Draws nothing, makes nothing, moves no bar.
import sys, math
X0, Y0 = 642, 443
def jsround(v): return math.floor(v + 0.5)
log = open(sys.argv[1], errors='replace').read().split('\n')
c = [l for l in log if '[mouthpage SCRATCH c103 columns] film' in l][0]
cut = {}
for part in c.split('): ', 1)[1].split(' | '):
    k, body = part.split(': ', 1)
    cut[int(k.split()[1])] = [tuple(float(v) if '.' in v else int(v) for v in col.split()) for col in body.split(', ')]
def lows_of(cols):
    xs = [q[0] for q in cols]; ends = [q[2] for q in cols]; n = len(xs); lows = []; i = 0
    while i < n:
        j = i
        while j + 1 < n and xs[j + 1] == xs[j] + 1 and ends[j + 1] == ends[i]: j += 1
        if i > 0 and j + 1 < n and ends[i - 1] < ends[i] and ends[j + 1] < ends[i]: lows.append((xs[i], xs[j], ends[i]))
        i = j + 1
    outer = max(1, jsround(n * 0.08)); first, last = xs[0], xs[-1]
    pts = [l for l in lows if l[1] - l[0] + 1 <= 4 and l[0] >= first + outer and l[1] <= last - outer]
    return lows, pts, outer, first, last
prev = None
for K in sorted(cut):
    lows, pts, outer, first, last = lows_of(cut[K])
    print('cut %d: %d columns, box x %d to %d, the outer %d columns at each end off row 11; %d low points, %d of them points' % (K, len(cut[K]), first - X0, last - X0, outer, len(lows), len(pts)))
    for l in lows:
        print('   low point at box x %d to %d (%d columns), end y %d%s' % (l[0] - X0, l[1] - X0, l[1] - l[0] + 1, l[2] - Y0, ': a POINT of row 11' if l in pts else (': not a point (over 4 columns)' if l[1] - l[0] + 1 > 4 else ': not a point (in the outer columns)')))
    if prev is not None:
        a = {q[0]: q[2] for q in cut[prev]}; mv = [(q[0] - X0, a[q[0]] - Y0, q[2] - Y0) for q in cut[K] if q[0] in a and a[q[0]] != q[2]]
        print('   columns whose end moved against the cut of %d: %d%s' % (prev, len(mv), (': ' + ', '.join('x %d y %d to %d' % m for m in mv[:40])) if mv else ''))
    prev = K
print("COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.")
