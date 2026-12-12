#!/usr/bin/env python3
# c170.py <print limit> <c160.out> <c166.out>  -- by my own two prints alone: no draw, no make, no read of the tree.
# What my sum of Mail 516 (c160.py, c156's terms) held for the felt lamp at the 7 px of the +x end, beside what the two
# draws of B6814 (c) show (c166.py). Lum to light and back by the 2.2 power, as c156's own line "pred". K = pi * 0.140 *
# 0.8221 as c156 took it. Names no value for the game. Writes nothing. It meets nothing.
import sys, re, math
lim = int(sys.argv[1]); s160 = open(sys.argv[2]).read().split('\n'); s166 = open(sys.argv[3]).read().split('\n'); L = []
px = [re.search(r'share ([0-9.]+) > ([0-9.]+)\. Sum alone ([0-9.]+) > ([0-9.]+)', s) for s in s160 if s.startswith('+x END px')]; px = [tuple(float(v) for v in m.groups()) for m in px if m]
cell = {}
for s in s166:
    m = re.match(r'^CELL (BASE|TRIAL) film, (\+x END|LOW END).*?as it stands ([0-9.]+).*?at nought ([0-9.]+)', s)
    if m: cell[(m.group(1), m.group(2))] = (float(m.group(3)), float(m.group(4)))
val = [re.search(r'p4 felt lamp value: before ([0-9.]+) ([0-9.]+) ([0-9.]+);', s) for s in s166]; val = [tuple(float(v) for v in m.groups()) for m in val if m]
K = math.pi * 0.140 * 0.8221; n = len(px)
if n and ('BASE', '+x END') in cell and ('TRIAL', '+x END') in cell:
    sb = sum(p[0] for p in px) / n; st = sum(p[1] for p in px) / n; eb = sum(p[2] for p in px) / n; et = sum(p[3] for p in px) / n
    L.append('+x end, %d px of c160.out: the sum\'s felt share, mean: base %.4f, trial %.4f; px where the trial\'s share is 0.0000: %d of %d' % (n, sb, st, sum(1 for p in px if p[1] == 0), n))
    L.append('the sum, mean of the px, in its own unit: base all else %.4f, felt at most %.4f; trial all else %.4f, felt at most %.4f' % (eb, K * sb, et, K * st))
    fb = K * sb / (eb + K * sb); ft = K * st / (et + K * st) if et + K * st > 0 else 0.0
    (b0, b1), (t0, t1) = cell[('BASE', '+x END')], cell[('TRIAL', '+x END')]
    db = 1 - (b1 / b0) ** 2.2; dt = 1 - (t1 / t0) ** 2.2
    L.append('THE FELT\'S PART OF THE LIGHT at the +x end: base, the sum at most %.2f, the draws %.2f (Lum %.1f > %.1f); trial, the sum at most %.2f, the draws %.2f (Lum %.1f > %.1f)' % (fb, db, b0, b1, ft, dt, t0, t1))
    L.append('the sum would put the base at nought at Lum %.1f; the draw shows %.1f. All else, trial over base: the sum %.2f times the light, the draws %.2f times' % (b0 * (1 - fb) ** (1 / 2.2), b1, et / eb, (t1 / b1) ** 2.2))
    L.append('SO: which way (the trial takes next to no felt light there) the sum and the draws say alike; how much, they do not: the sum holds the felt\'s part of the base\'s light too small')
else: L.append('not read: px lines %d, cells %d' % (n, len(cell)))
for v in val[:2]: L.append('the lamp holder\'s value at the still: %.4f %.4f %.4f; its luma by W709 %.4f; the sum took 0.8221' % (v + (0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2],)))
L.append('far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
for s in L[:lim]: print(s[:260])
print('(%d lines left out of %d)' % (max(0, len(L) - lim), len(L)))
