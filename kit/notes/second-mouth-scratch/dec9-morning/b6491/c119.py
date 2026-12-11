# SCRATCH c119.py: a sum, by file alone, from my kept log of the draw c115. No draw, no make.
# args: <page_c115.film.log> <print limit>
# Row 1's own rule, from the test's lines 508 to 522 at bcbbbe7c (DARK 70, LIT 90, Lum 0.2126 R + 0.7152 G + 0.0722 B):
# in each column of the outline (top = its first px, end = the run's last), from = the first y of top..end whose Lum as
# lit is at least LIT (else end + 1); the count is the run upward from from - 1 while the Lum as lit is under DARK.
# The log holds the outline's px alone (first still and turned still), so the sum counts the run INSIDE the outline and
# says in which columns the run reaches the outline's top (there it would go on into px the log does not hold).
# A shade is laid on every outline px as a share on the screen's numbers (rounded). Places on a table; no value named.
import sys, re
import numpy as np
LOG = sys.argv[1]; LIM = int(sys.argv[2]) if len(sys.argv) > 2 else 30
lines = []
def out(s): lines.append(s)
def done():
    out('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.')
    for s in lines[:LIM]: print(s[:900] + (' ...[%d letters left out]' % (len(s) - 900) if len(s) > 900 else ''))
    print('(%d lines left out of %d; limit %d)' % (max(0, len(lines) - LIM), len(lines), LIM)); sys.exit(0)
px = {}
for s in open(LOG, errors='replace').read().split('\n'):
    if 'c115 px: ' not in s: continue
    for tok in s.split('c115 px: ')[1].split(' '):
        q = re.match(r'^(-?\d+),(\d+):(\d+),(\d+),(\d+),(\d+),(\d+),(\d+)$', tok)
        if q: px[(int(q.group(1)), int(q.group(2)))] = [int(q.group(k)) for k in range(3, 9)]
if not px: out('no c115 px in the log; no sum'); done()
W = np.array([0.2126, 0.7152, 0.0722]); DARK, LIT = 70, 90
R1 = set([132] + list(range(134, 143)) + [256, 257, 258, 260, 263])
xs = sorted(set(k[0] for k in px)); cols = []; left = 0
for x in xs:
    ys = sorted(k[1] for k in px if k[0] == x); top = ys[0]; end = top
    while (x, end + 1) in px: end += 1
    left += len(ys) - (end - top + 1); cols.append((x, top, end))
out('the log: %d outline px in %d columns, box x %d to %d; px under a gap in their column (outside the run, not read): %d' % (len(px), len(cols), xs[0], xs[-1], left))
def count(which, share):
    ins = 0; ins1 = 0; reach = set(); dcols = set()
    for x, top, end in cols:
        L = {}
        for y in range(top, end + 1):
            v = np.array(px[(x, y)][0:3] if which == 0 else px[(x, y)][3:6], dtype=float)
            L[y] = float(np.rint(v * share) @ W)
        frm = end + 1
        for y in range(top, end + 1):
            if L[y] >= LIT: frm = y; break
        y = frm - 1; n = 0
        while y >= top and L[y] < DARK: n += 1; y -= 1
        if y < top: reach.add(x)
        if n: dcols.add(x)
        ins += n; ins1 += n if x in R1 else 0
    return ins, ins1, reach, dcols
b = count(0, 1.0); t = count(1, 1.0)
out('W1, the base (first still): dark px of row 1\'s run inside the outline: %d (the page\'s own print on c114: 7). %s' % (b[0], 'HELD' if b[0] == 7 else 'MISSED'))
out('W2, the turned still of c115: %d (the page\'s own print on c115: 9). %s' % (t[0], 'HELD' if t[0] == 9 else 'MISSED'))
out('the base: %d of them in row 1\'s 15 columns; columns with dark inside: %s; columns whose run reaches the outline\'s top: %d (%d of row 1\'s 15)' % (b[1], sorted(b[3]), len(b[2]), len(b[2] & R1)))
for sh in (0.98, 0.96, 0.94, 0.90):
    r = count(0, sh); new = sorted(r[2] - b[2]); gone = sorted(b[2] - r[2])
    out('a share of %.2f on the outline\'s px: inside %d (%+d on the base), %d in row 1\'s 15 columns; columns with dark inside: %s; columns that newly reach the top: %s; that no longer reach it: %s' % (sh, r[0], r[0] - b[0], r[1], sorted(r[3]), new, gone))
done()
