#!/usr/bin/env python3
# c112u.py <base log> <log> [<log> ...]: a read at rest of film row 13 (the dark at the corners and the row's width, as
# shares of the mouth's width) from kept logs; no draw, makes nothing. Row 13's own line in each log; then, for the
# first log (the base), plain arithmetic: by how many px each end of the row would have to stand farther in for all
# three shares to stand inside their bands, IF the px an end leaves read dark and the mouth's width stands (neither is
# shown by this read). For a later log against the base: what each number did.
import re, sys


def read(path):
    txt = open(path, errors='replace').read()
    m = re.search(r"\[mouthpage\] film corners on the trial head.*", txt)
    if not m: return None
    q = re.search(r"stands on x (\d+) to (\d+), (\d+) px .*? outward of its ends (\d+) and (\d+) px of a mouth of (\d+) px: "
                  r"([\d.]+) and ([\d.]+) \(bars ([\d.]+) and ([\d.]+), each within ([\d.]+);.*?the row ([\d.]+) of the mouth "
                  r"\(the copy .*?: ([\d.]+), within ([\d.]+)\)", m.group(0))
    if not q: return None
    d = dict(zip(('x0', 'x1', 'row', 'gl', 'gr', 'mouth'), (int(q.group(k)) for k in range(1, 7))))
    d.update(zip(('sl', 'sr', 'bl', 'br', 'tol', 'rs', 'rb', 'rtol'), (float(q.group(k)) for k in range(7, 15))))
    return d


def states(gl, gr, row, mouth, d):
    return (abs(gl / mouth - d['bl']) <= d['tol'], abs(gr / mouth - d['br']) <= d['tol'], abs(row / mouth - d['rb']) <= d['rtol'])


base = None
for path in sys.argv[1:]:
    d = read(path)
    name = path.split('/')[-1]
    if d is None:
        print('LOG %s: no corners line that parses' % name); continue
    st = states(d['gl'], d['gr'], d['row'], d['mouth'], d)
    print('LOG %s: row x %d to %d, %d px; gaps %d (left) and %d (right) px; mouth %d px; shares %.3f, %.3f, row %.3f; '
          'left %s, right %s, row %s' % (name, d['x0'], d['x1'], d['row'], d['gl'], d['gr'], d['mouth'], d['gl'] / d['mouth'],
                                         d['gr'] / d['mouth'], d['row'] / d['mouth'], *('in' if s else 'OUT' for s in st)))
    if base is None:
        base = d
        M = d['mouth']
        print('  bands in px of this mouth: left gap %.1f to %.1f; right gap %.1f to %.1f; row %.1f to %.1f' % (
            (d['bl'] - d['tol']) * M, (d['bl'] + d['tol']) * M, (d['br'] - d['tol']) * M, (d['br'] + d['tol']) * M,
            (d['rb'] - d['rtol']) * M, (d['rb'] + d['rtol']) * M))
        ok = [(a, b) for a in range(0, 41) for b in range(0, 41) if all(states(d['gl'] + a, d['gr'] + b, d['row'] - a - b, M, d))]
        b0 = [b for a, b in ok if a == 0]; a0 = [a for a, b in ok if b == 0]
        print('  ARITHMETIC, whole px, the mouth standing at %d px and each px an end leaves read as dark:' % M)
        print('    the right end alone farther in: %s' % ('%d to %d px take all three inside' % (min(b0), max(b0)) if b0 else 'no step takes all three inside'))
        print('    the left end alone farther in: %s' % ('%d to %d px take all three inside' % (min(a0), max(a0)) if a0 else 'no step takes all three inside'))
        if ok:
            s = min(a + b for a, b in ok)
            print('    both: %d pairs of steps take all three inside; the least sum is %d px (left %s with right %s)' % (
                len(ok), s, sorted({a for a, b in ok if a + b == s}), sorted({b for a, b in ok if a + b == s})))
    else:
        print('  against the base: row first x %+d, last x %+d, row %+d px; left gap %+d, right gap %+d; mouth %+d px' % (
            d['x0'] - base['x0'], d['x1'] - base['x1'], d['row'] - base['row'], d['gl'] - base['gl'], d['gr'] - base['gr'],
            d['mouth'] - base['mouth']))
print('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with '
      'the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.')
