#!/usr/bin/env python3
# c112v.py <log> [<log> ...]: a read at rest, no draw. From each kept log's own no-bar print "film lower edge by column"
# (the last tooth px's y in each column of the upper row): the low points recounted by the test's rule (a level run of
# columns whose neighbour on each side has a smaller y), beside the count the log prints; then the level runs from
# x 198 on, each with its neighbours' y and whether the rule counts it. To say why row 10 counted 5 on w11 and 6 on w13.
import re, sys

first = None
for path in sys.argv[1:]:
    txt = open(path, errors='replace').read(); name = path.split('/')[-1]
    m = re.search(r"film lower edge by column.*?from x (\d+), the last tooth px's y in each column: ([\d ]+)", txt)
    n = re.search(r"film notches on the trial head[^:]*: (\d+) low points", txt)
    if not m:
        print('LOG %s: no by-column line' % name); continue
    x0 = int(m.group(1)); ys = [int(v) for v in m.group(2).split()]
    runs = []; i = 0
    while i < len(ys):
        j = i
        while j + 1 < len(ys) and ys[j + 1] == ys[i]: j += 1
        left = ys[i - 1] if i > 0 else None; right = ys[j + 1] if j + 1 < len(ys) else None
        low = left is not None and right is not None and left < ys[i] and right < ys[i]
        runs.append((x0 + i, x0 + j, ys[i], left, right, low)); i = j + 1
    cnt = sum(1 for r in runs if r[5])
    print('LOG %s: %d columns from x %d to %d; low points by the rule %d; the log prints %s' % (
        name, len(ys), x0, x0 + len(ys) - 1, cnt, n.group(1) if n else 'none'))
    if first is None: first = ys
    else:
        k = 0
        while k < min(len(ys), len(first)) and ys[k] == first[k]: k += 1
        print('  the same as the first log from x %d to x %d; first unlike column x %d' % (x0, x0 + k - 1, x0 + k))
    for a, b, y, l, r, low in runs:
        if b >= 198:
            print('  x %d to %d (%d columns) at y %d; the neighbours %s and %s: %s' % (
                a, b, b - a + 1, y, l, r, 'a low point' if low else 'not a low point'))
print('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with '
      'the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.')
