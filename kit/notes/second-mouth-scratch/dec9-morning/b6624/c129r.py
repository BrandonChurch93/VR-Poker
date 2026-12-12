#!/usr/bin/env python3
# c129r.py <page_c129.film.log> <page_c124.film.log> <page_c115.film.log> <print limit>  -- B6624 (3): the read of the one trace still by the colour way (c126r.py's logic, with the teeth's mean and the no-answer guard added).
# Reads the probe's lines of c126 (tag "SCRATCH c120] film probe "): the lamps' names and strengths, the lamp's strength before,
# right after the still and put back, and the two px blocks (first, l5off; x 774..905, y 518..558, rgb hex). From c124's kept log
# it reads the blocks first and turned, for the tool's own check (K5) and for a side-by-side.
# Row 1 is counted by the test's own rule (lines 508 to 522 at bcbbbe7c; DARK 70, LIT 90; Lum 0.2126 R + 0.7152 G + 0.0722 B) on
# the outline of my kept c115 log, as c124r.py did. THE TOOL'S OWN CHECK: the first still must give 33 px in row 1's 15 columns.
# The 7 px of the +x end are the head-skin px named by c125 (box x,y). The low end's 19 are the first still's dark px at box x 134..142.
# Writes no file. Print limit as an argument; the count of lines left out is printed.
import sys, re
import numpy as np
LOG, LOG124, LOG115 = sys.argv[1:4]; LIM = int(sys.argv[4]) if len(sys.argv) > 4 else 40
lines = []
def out(s): lines.append(s)
def done():
    out('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.')
    for s in lines[:LIM]: print(s[:1500] + (' ...[%d letters left out]' % (len(s) - 1500) if len(s) > 1500 else ''))
    print('(%d lines left out of %d; limit %d)' % (max(0, len(lines) - LIM), len(lines), LIM)); sys.exit(0)
X0, X1, Y0, Y1 = 774, 905, 518, 558; BW, BH = X1 - X0 + 1, Y1 - Y0 + 1
def probes(path):
    log = open(path, errors='replace').read().split('\n')
    pr = [s.split('] film probe ', 1)[1] for s in log if 'SCRATCH c120] film probe ' in s]
    seen = set(); pr = [s for s in pr if not (s in seen or seen.add(s))]
    return log, pr
RGBB = {}
def blocks(pr, tag):
    b = {}
    for s in pr:
        q = re.match(r'^%s block (\w+): ([0-9a-f]+)$' % tag, s)
        if q and len(q.group(2)) == BW * BH * 6:
            h = q.group(2); a = np.array([int(h[k:k + 2], 16) for k in range(0, len(h), 2)], dtype=float).reshape(BH, BW, 3)
            b[q.group(1)] = a @ np.array([0.2126, 0.7152, 0.0722]); RGBB[q.group(1) if tag == 'p3' else tag + q.group(1)] = a
    return b
log, pr = probes(LOG)
marks = [s for s in log if re.search(r'^\s*(✓|×)\s+browser', s)]; tests = [s.strip() for s in log if re.match(r'^\s*Tests\s', s)]
tout = [s.strip()[:160] for s in log if 'timed out' in s.lower()]
out('THE RUN (K6: 8 failed, 8 passed; red by place 1, 5, 7, 8, 9, 12, 13, 15; no time-out): "%s"; rows read %d; red by place %s; lines saying "timed out" %d%s; probe lines %d' % (tests[0] if tests else 'no Tests line', len(marks), [k + 1 for k, s in enumerate(marks) if '×' in s], len(tout), (' ("%s")' % tout[0]) if tout else '', len(pr)))
own = [s.strip()[:300] for s in log if "the page's still" in s and 'upper row' in s]
if own: out('THE PAGE\'S OWN PRINT of the first still: %s' % own[0])
for s in pr:
    if 'probe failed' in s or s.startswith('lines left out') or s.startswith('p3 no still'): out('the probe says: %s' % s[:400])
for s in pr:
    if s.startswith('p3 lamps: ') or s.startswith('p3 lamp: ') or s.startswith('p3 still '): out('PROBE THREE, %s' % s[3:900])
blk = blocks(pr, 'p3'); _, pr124 = probes(LOG124); b124 = blocks(pr124, 'p1')
if 'first' not in blk: out('no first block in the log; no count'); done()
F = blk['first']
if 'first' in b124:
    d = int(np.sum(np.abs(F - b124['first']) > 0)); out('THE TOOL\'S OWN CHECK (K5: 0 px differ): this draw\'s first block against c124\'s first block: %d of %d px differ, the largest %.1f Lum. %s' % (d, BW * BH, float(np.max(np.abs(F - b124['first']))), 'HELD' if d == 0 else 'MISSED'))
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
DARK, LIT = 70, 90
def row1(L):
    px = []; over = []
    for bx in sorted(run):
        x = bx + 642 - X0; top, end = run[bx]
        if not (0 <= x < BW) or end > Y1: continue
        frm = end + 1
        for y in range(top, end + 1):
            if L[y - Y0, x] >= LIT: frm = y; break
        y = frm - 1
        if y >= Y0: over.append((bx, y))
        while y >= Y0 and L[y - Y0, x] < DARK: px.append((bx, y)); y -= 1
    return px, over
R15 = [132, 134, 135, 136, 137, 138, 139, 140, 141, 142, 256, 257, 258, 260, 263]
p0, ov0 = row1(F); c0 = sorted(set(b for b, y in p0)); ok = len(p0) == 33 and c0 == R15
out('THE TOOL\'S OWN CHECK: on the first still row 1 by the rule gives %d px in %d columns (33 in row 1\'s 15: %s). %s' % (len(p0), len(c0), ok, 'HELD' if ok else 'MISSED: no count below is leaned on'))
g = lambda L, p: L[p[1] - Y0, p[0] + 642 - X0]
if 'l5off' not in blk: out('no l5off block in the log; no count'); done()
L = blk['l5off']
WHOLE = [s for s in pr if s.startswith('p3 still rect the whole still')]; NDIF = int(re.search(r'px that differ (\d+)', WHOLE[0]).group(1)) if WHOLE else -1
GUARD = [s for s in pr if s.startswith('p3 lamp: ')]; BLACK = bool(GUARD) and 'right after the still: colour 0 0 0;' in GUARD[0]
ANS = NDIF > 0 and BLACK
out('THE ANSWER GUARD: px of the whole still that differ %d; the colour read right after the still was 0 0 0: %s. %s' % (NDIF, BLACK, 'An answer may be read below.' if ANS else 'NO ANSWER: no line below is leaned on; the trace is closed.'))
WR = np.array([0.299, 0.587, 0.114]); OUTL = [(bx, y) for bx in sorted(cols) for y in sorted(cols[bx]) if 0 <= bx + 642 - X0 < BW and Y0 <= y <= Y1]
tm = lambda a: float(np.mean([a[y - Y0, bx + 642 - X0] @ WR for bx, y in OUTL]))
out('THE UPPER TEETH over the outline px of my kept c115 log (%d px inside the block), mean Lum by the readers\x27 weights: first %.2f > L5 black %.2f (change %.2f). THE TOOL\x27S OWN CHECK (the page prints 170 on the first): %s. Q9 (falls by 1 to 6): %s' % (len(OUTL), tm(RGBB['first']), tm(RGBB['l5off']), tm(RGBB['l5off']) - tm(RGBB['first']), 'HELD' if abs(tm(RGBB['first']) - 170) <= 1 else 'MISSED: this mean is not the page\x27s 170', 'HELD' if 1 <= tm(RGBB['first']) - tm(RGBB['l5off']) <= 6 else 'MISSED'))
HI7 = [(256, 533), (257, 533), (258, 533), (258, 532), (260, 533), (260, 532), (260, 531)]
LO19 = [p for p in p0 if 134 <= p[0] <= 142]
dh = [g(L, p) - g(F, p) for p in HI7]; dl = [g(L, p) - g(F, p) for p in LO19]
T = b124.get('turned')
out('THE +x END, the 7 px, box x,y: Lum first > L5 off%s: %s' % (' (c124\'s turned beside it)' if T is not None else '', ' '.join('%d,%d:%.0f>%.0f%s' % (p[0], p[1], g(F, p), g(L, p), ('(%.0f)' % g(T, p)) if T is not None else '') for p in HI7)))
f8 = sum(1 for d in dh if d <= -8); st = sum(1 for d in dh if abs(d) < 3); f3 = sum(1 for d in dh if d <= -3)
way = 'WAY B (they fall)' if f8 >= 5 else ('WAY A (they stay)' if st == 7 else 'NEITHER WAY as worded')
out('THE +x END, counted: of the 7 px, fall by 8 Lum or more %d, fall by 3 or more %d, stay within 3 Lum %d, rise by 3 or more %d; mean %.1f > %.1f (change %.1f; least %.1f, most %.1f). By the words: %s. K1 (WAY B, 5 or more fall by 8 or more): %s' % (
    f8, f3, st, sum(1 for d in dh if d >= 3), np.mean([g(F, p) for p in HI7]), np.mean([g(L, p) for p in HI7]), np.mean(dh), min(dh), max(dh), way, 'HELD' if f8 >= 5 else 'MISSED'))
out('THE LOW END, the %d px at box x 134 to 142: mean %.1f > %.1f (change %.1f; least %.1f, most %.1f); fall by 3 or more %d, stay within 3 %d. K2 (the mean falls by 3 or more): %s' % (
    len(LO19), np.mean([g(F, p) for p in LO19]), np.mean([g(L, p) for p in LO19]), np.mean(dl), min(dl), max(dl), sum(1 for d in dl if d <= -3), sum(1 for d in dl if abs(d) < 3), 'HELD' if np.mean(dl) <= -3 else 'MISSED'))
p1, ov1 = row1(L); c1 = sorted(set(b for b, y in p1))
out('ROW 1 BY THE RULE with L5 off: %d dark px in %d columns (bar 0; first still %d in %d), tallest run %d, columns box x %s. K3 (33 or more px, 15 or more columns): %s' % (
    len(p1), len(c1), len(p0), len(c0), max([sum(1 for b, y in p1 if b == c) for c in c1] or [0]), c1, 'HELD' if len(p1) >= 33 and len(c1) >= 15 else 'MISSED'))
out('THE 33 PX, box x,y: Lum first > L5 off: %s' % ' '.join('%d,%d:%.0f>%.0f' % (p[0], p[1], g(F, p), g(L, p)) for p in p0))
for a, b in ((132, 142), (143, 199), (200, 255), (256, 263)):
    S = [p for p in ov0 if a <= p[0] <= b]
    if S:
        dd = [g(L, p) - g(F, p) for p in S]
        out('THE PX RIGHT OVER THE TOOTH TOPS, box x %d to %d: %d px, L5 off against the first: mean %.1f Lum (darker by 3 or more %d, within 3 %d, lighter by 3 or more %d)' % (a, b, len(S), np.mean(dd), sum(1 for d in dd if d <= -3), sum(1 for d in dd if abs(d) < 3), sum(1 for d in dd if d >= 3)))
D = L - F
out('THE WHOLE BLOCK (%d px): mean change %.2f Lum; px darker by 3 or more %d, lighter by 3 or more %d, within 1 Lum %d; by thirds of its width, mean change: screen-left %.2f, middle %.2f, screen-right %.2f' % (
    BW * BH, float(np.mean(D)), int(np.sum(D <= -3)), int(np.sum(D >= 3)), int(np.sum(np.abs(D) < 1)), float(np.mean(D[:, :BW // 3])), float(np.mean(D[:, BW // 3:2 * BW // 3])), float(np.mean(D[:, 2 * BW // 3:]))))
done()
