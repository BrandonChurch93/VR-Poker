#!/usr/bin/env python3
# c111row59.py <log>: a read at rest of the log's own c103 column print (the outline's columns at each cut: x, top y,
# end y, ...) by the rules of rows 5 and 9 (test lines 525 to 531: a sixth of the columns at each end and the outermost
# 8 in 100 against the middle third, by height). Prints the two rows at each cut, what heights the bars ask at the
# middle's height, the outer 22 columns one by one at cut 127, and how many px the bars ask off each end, set against
# the outline's px. Draws nothing, moves no bar.
import re, sys
log = open(sys.argv[1], errors='replace').read().split('\n')
ln = [l for l in log if '[mouthpage SCRATCH c103 columns] film' in l][0]
X0 = 642
B5L, B5R, C9L, C9R, W9 = 0.61, 0.76, 0.39, 0.64, 0.06
def mean(v): return sum(v) / max(1, len(v))
for cut, body in re.findall(r'cut (\d+): ((?:\d+ \d+ \d+ [\d.]+ \d+ \d+ \d+(?:, )?)+)', ln):
    cols = sorted(tuple(float(v) for v in c.split()) for c in body.split(', ') if c.strip())
    tall = [int(c[2] - c[1] + 1) for c in cols]; n = len(tall)
    sixth, third, outer = round(n / 6), round(n / 3), max(1, round(n * 0.08))
    L, R, M = mean(tall[:sixth]), mean(tall[n - sixth:]), mean(tall[third:n - third])
    LO, RO = mean(tall[:outer]), mean(tall[n - outer:])
    r5 = 'RED' if (L / M > B5L or R / M > B5R) else 'inside'
    r9 = 'RED' if (abs(LO / M - C9L) > W9 or abs(RO / M - C9R) > W9) else 'inside'
    print('cut %s: %d columns, %d px; row 5: sixths of %d: left %.1f, right %.1f, middle %.1f px: %.3f and %.3f (bars %.2f and %.2f at most): %s; row 9: outermost %d: left %.1f, right %.1f px: %.3f and %.3f (the copy %.2f and %.2f within %.2f): %s' % (
        cut, n, sum(tall), sixth, L, R, M, L / M, R / M, B5L, B5R, r5, outer, LO, RO, LO / M, RO / M, C9L, C9R, W9, r9))
    if cut == '127':
        print('cut 127, what the bars ask at a middle of %.1f px: row 5 left at most %.2f px (now %.1f: %.2f px a column too tall, %d px over the band\'s %d columns), right at most %.2f px (now %.1f: %.2f px too tall, %d px)' % (
            M, B5L * M, L, L - B5L * M, round((L - B5L * M) * sixth + 0.5), sixth, B5R * M, R, R - B5R * M, round((R - B5R * M) * sixth + 0.5)))
        print('cut 127: row 9 left %.2f to %.2f px (now %.1f: %.2f to %.2f px a column too tall, %d to %d px over its %d columns), right %.2f to %.2f px (now %.1f: %.2f to %.2f px too tall, %d to %d px)' % (
            (C9L - W9) * M, (C9L + W9) * M, LO, LO - (C9L + W9) * M, LO - (C9L - W9) * M, round((LO - (C9L + W9) * M) * outer + 0.5), round((LO - (C9L - W9) * M) * outer + 0.5), outer,
            (C9R - W9) * M, (C9R + W9) * M, RO, RO - (C9R + W9) * M, RO - (C9R - W9) * M, round((RO - (C9R + W9) * M) * outer + 0.5), round((RO - (C9R - W9) * M) * outer + 0.5)))
        print('cut 127: with the ends as they are, the middle would have to stand at: row 5 left %.1f px or more, right %.1f px or more; row 9 left %.1f to %.1f px, right %.1f to %.1f px (now %.1f)' % (L / B5L, R / B5R, LO / (C9L + W9), LO / (C9L - W9), RO / (C9R + W9), RO / (C9R - W9), M))
        print('cut 127: the left sixth column by column (box x: height, top y to end y): ' + ', '.join('%d: %d, %d to %d' % (c[0] - X0, t, c[1], c[2]) for c, t in list(zip(cols, tall))[:sixth]))
        print('cut 127: the right sixth column by column: ' + ', '.join('%d: %d, %d to %d' % (c[0] - X0, t, c[1], c[2]) for c, t in list(zip(cols, tall))[n - sixth:]))
        mid = list(zip(cols, tall))[third:n - third]
        print('cut 127: the middle third: box x %d to %d, heights %d to %d px, tops y %d to %d, ends y %d to %d' % (mid[0][0][0] - X0, mid[-1][0][0] - X0, min(t for _, t in mid), max(t for _, t in mid), min(c[1] for c, _ in mid), max(c[1] for c, _ in mid), min(c[2] for c, _ in mid), max(c[2] for c, _ in mid)))
        ends = list(zip(cols, tall))[:sixth] + list(zip(cols, tall))[n - sixth:]
        print('cut 127: the two sixths: tops y %d to %d, ends y %d to %d; the ends\' lower edge stands %d to %d px over the middle third\'s lowest edge (y %d)' % (min(c[1] for c, _ in ends), max(c[1] for c, _ in ends), min(c[2] for c, _ in ends), max(c[2] for c, _ in ends),
              max(c[2] for c, _ in mid) - max(c[2] for c, _ in ends), max(c[2] for c, _ in mid) - min(c[2] for c, _ in ends), max(c[2] for c, _ in mid)))
print("COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.")
