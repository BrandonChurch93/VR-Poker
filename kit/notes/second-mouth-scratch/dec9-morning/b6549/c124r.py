#!/usr/bin/env python3
# c124r.py <page_c124.film.log> <page_c115.film.log> <print limit>  -- B6549 (2): the read of the draw c124's two probes.
# PROBE TWO: prints the probe's own short lines (camera, the eye's kind, the camera's own numbers, the differences of the
#   page's matrices against the made ones, the largest px between the two eyes on the 24 points). The lay's score through the
#   page's matrices is c120r.py's, run apart on the same log.
# PROBE ONE: reads the five px blocks (first, moved1, rest1, turned, back; x 774..905, y 518..558, rgb hex) and counts
#   row 1 anew on each by the test's own rule (lines 508 to 522 at bcbbbe7c; DARK 70, LIT 90; Lum 0.2126 R + 0.7152 G + 0.0722 B):
#   in each outline column (top, end from my kept c115 log, the first still's outline), from = the first y of top..end whose
#   Lum is at least LIT (else end + 1); the count is the run upward from from - 1 while the Lum is under DARK.
#   THE TOOL'S OWN CHECK: on the first still it must give 33 px in row 1's 15 columns; if not, it says so and no count is leaned on.
#   Then for each arm: of the first still's 33 px, by end, how many stand at Lum 70 or over; row 1's count by the rule;
#   and the 33 px one by one, before and after. Writes no file. Print limit as an argument; the count of lines left out is printed.
import sys, re
import numpy as np
LOG, LOG115 = sys.argv[1:3]; LIM = int(sys.argv[3]) if len(sys.argv) > 3 else 40
lines = []
def out(s): lines.append(s)
def done():
    out('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.')
    for s in lines[:LIM]: print(s[:1500] + (' ...[%d letters left out]' % (len(s) - 1500) if len(s) > 1500 else ''))
    print('(%d lines left out of %d; limit %d)' % (max(0, len(lines) - LIM), len(lines), LIM)); sys.exit(0)
log = open(LOG, errors='replace').read().split('\n')
pr = [s.split('] film probe ', 1)[1] for s in log if 'SCRATCH c120] film probe ' in s]
seen = set(); pr = [s for s in pr if not (s in seen or seen.add(s))]
marks = [s for s in log if re.search(r'^\s*(✓|×)\s+browser', s)]; tests = [s.strip() for s in log if re.match(r'^\s*Tests\s', s)]
out('THE RUN (F1: 8 failed, 8 passed; red by place 1, 5, 7, 8, 9, 12, 13, 15): "%s"; rows read %d; red by place %s; lines saying "timed out" %d; probe lines %d' % (tests[0] if tests else 'no Tests line', len(marks), [k + 1 for k, s in enumerate(marks) if '×' in s], sum(1 for s in log if 'timed out' in s.lower()), len(pr)))
for s in pr:
    if 'probe failed' in s or s.startswith('lines left out'): out('the probe says: %s' % s[:400])
for k in ('camera: ', 'camera-own: '):
    for s in pr:
        if s.startswith(k): out('PROBE TWO, %s' % s[:900])
for s in pr:
    if s.startswith('eye: '): out('PROBE TWO, the eye: %s' % s.split('; projectionMatrix')[0][:400])
    if s.startswith('made-eye: '): out('PROBE TWO, the page\'s matrices against the made ones: %s' % s.split('; the largest difference')[1][:400] if '; the largest difference' in s else s[:300])
    if s.startswith('made-points: '): out('PROBE TWO, the 24 points through the two eyes: %s' % s.split('; the largest px')[1][:200] if '; the largest px' in s else s[:300])
# probe one
for s in pr:
    if s.startswith('p1 head: ') or s.startswith('p1 still '): out('PROBE ONE, %s' % s[3:900])
X0, X1, Y0, Y1 = 774, 905, 518, 558; BW, BH = X1 - X0 + 1, Y1 - Y0 + 1
blk = {}
for s in pr:
    q = re.match(r'^p1 block (\w+): ([0-9a-f]+)$', s)
    if q and len(q.group(2)) == BW * BH * 6:
        h = q.group(2); a = np.array([int(h[k:k + 2], 16) for k in range(0, len(h), 2)], dtype=float).reshape(BH, BW, 3)
        blk[q.group(1)] = a @ np.array([0.2126, 0.7152, 0.0722])
    elif s.startswith('p1 block '): out('a block of another size: %s, %d letters' % (s[:24], len(s)))
if 'first' not in blk: out('no first block in the log; no count'); done()
cols = {}
for s in open(LOG115, errors='replace').read().split('\n'):
    if 'c115 px: ' not in s: continue
    for tok in s.split('c115 px: ')[1].split(' '):
        q = re.match(r'^(-?\d+),(\d+):', tok)
        if q: cols.setdefault(int(q.group(1)), set()).add(int(q.group(2)))
run = {}
for bx, ys in cols.items():
    top = min(ys); end = top
    while end + 1 in ys: end += 1
    run[bx] = (top, end)
out('THE OUTLINE from c115\'s log: %d columns, box x %d to %d; tops y %d to %d; ends y %d to %d; the block holds y %d to %d' % (len(run), min(run), max(run), min(t for t, e in run.values()), max(t for t, e in run.values()), min(e for t, e in run.values()), max(e for t, e in run.values()), Y0, Y1))
DARK, LIT = 70, 90
def row1(L):
    px = []; edge = 0
    for bx in sorted(run):
        x = bx + 642 - X0; top, end = run[bx]
        if not (0 <= x < BW) or end > Y1: continue
        frm = end + 1
        for y in range(top, end + 1):
            if L[y - Y0, x] >= LIT: frm = y; break
        y = frm - 1
        while y >= Y0 and L[y - Y0, x] < DARK: px.append((bx, y)); y -= 1
        if y < Y0: edge += 1
    return px, edge
R15 = [132, 134, 135, 136, 137, 138, 139, 140, 141, 142, 256, 257, 258, 260, 263]
p0, e0 = row1(blk['first']); c0 = sorted(set(b for b, y in p0)); ok = len(p0) == 33 and c0 == R15
out('THE TOOL\'S OWN CHECK (F5): on the first still row 1 by the rule gives %d px in %d columns (33 in row 1\'s 15: %s); runs that reach the block\'s top %d. %s' % (len(p0), len(c0), ok, e0, 'HELD' if ok else 'MISSED: no count below is leaned on'))
lo = [p for p in p0 if p[0] <= 142]; hi = [p for p in p0 if p[0] >= 256]
out('THE 33 PX by end: low end (box x 132 to 142) %d px, of them box x 132 holds %d; high end (box x 256 to 263) %d px' % (len(lo), sum(1 for p in lo if p[0] == 132), len(hi)))
F = blk['first']; g = lambda L, p: L[p[1] - Y0, p[0] + 642 - X0]
for nm in ('moved1', 'rest1', 'turned', 'back'):
    if nm not in blk: out('%s: no block in the log' % nm); continue
    L = blk[nm]; p1, e1 = row1(L); c1 = sorted(set(b for b, y in p1))
    up = lambda S: sum(1 for p in S if g(L, p) >= DARK)
    out('%s: of the first still\'s 33 px, at Lum 70 or over now: low end %d of %d (box x 132: %d of %d), high end %d of %d, in all %d of 33; their mean Lum %.1f > %.1f (low end %.1f > %.1f, high end %.1f > %.1f); ROW 1 BY THE RULE: %d dark px in %d columns (bar 0; first still %d in %d), tallest run %d, columns box x %s; px of the block that differ from the first by a Lum or more: %d of %d' % (
        nm, up(lo), len(lo), up([p for p in lo if p[0] == 132]), sum(1 for p in lo if p[0] == 132), up(hi), len(hi), up(p0), np.mean([g(F, p) for p in p0]), np.mean([g(L, p) for p in p0]),
        np.mean([g(F, p) for p in lo]) if lo else float('nan'), np.mean([g(L, p) for p in lo]) if lo else float('nan'), np.mean([g(F, p) for p in hi]) if hi else float('nan'), np.mean([g(L, p) for p in hi]) if hi else float('nan'),
        len(p1), len(c1), len(p0), len(c0), max([sum(1 for b, y in p1 if b == c) for c in c1] or [0]), c1, int(np.sum(np.abs(L - F) >= 1)), BW * BH))
arms = [a for a in ('moved1', 'rest1', 'turned', 'back') if a in blk]
out('THE 33 PX, box x,y: Lum on the first still > %s: %s' % (' / '.join(arms), ' '.join('%d,%d:%.0f>%s' % (p[0], p[1], g(F, p), '/'.join('%.0f' % g(blk[a], p) for a in arms)) for p in p0)))
if 'turned' in blk and 'moved1' in blk and 'rest1' in blk:
    T = blk['turned']; M = blk['moved1']; Rr = blk['rest1']; up = lambda L, S: sum(1 for p in S if g(L, p) >= DARK)
    pT, _ = row1(T); pM, _ = row1(M)
    out('FORECAST: F6 turned, low end 12 to 19 rise: %d (%s); box x 132\'s px stay dark: %d of %d rise (%s); high end 2 to 4 rise: %d (%s); in all 14 to 23: %d (%s). F7 row 1 on turned 10 to 19 dark px: %d (%s). F8 rest1, fewer than 8 of 33 cross 70: %d (%s). F9 moved1 14 to 23 rise: %d (%s); row 1 on moved1 does not turn: %d dark px (%s)' % (
        up(T, lo), 'HELD' if 12 <= up(T, lo) <= 19 else 'MISSED', up(T, [p for p in lo if p[0] == 132]), sum(1 for p in lo if p[0] == 132), 'HELD' if up(T, [p for p in lo if p[0] == 132]) == 0 else 'MISSED',
        up(T, hi), 'HELD' if 2 <= up(T, hi) <= 4 else 'MISSED', up(T, p0), 'HELD' if 14 <= up(T, p0) <= 23 else 'MISSED', len(pT), 'HELD' if 10 <= len(pT) <= 19 else 'MISSED',
        up(Rr, p0), 'HELD' if up(Rr, p0) < 8 else 'MISSED', up(M, p0), 'HELD' if 14 <= up(M, p0) <= 23 else 'MISSED', len(pM), 'HELD' if len(pM) > 0 else 'MISSED'))
done()
