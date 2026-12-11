#!/usr/bin/env python3
# c113r.py <c113 log> <c112 log> <c113.lowest> <c113.prog> [limit of print lines, default 40]
# The reader of draw c113 (B6413 (1)): prints D1 to D7 against the forecasts of b6382/c113.words.txt (8722b53d) and
# b6413/c113.words2.txt, and the teeth's own line of light on sky share. At rest: it reads two kept logs and two small
# files; it runs no test and changes no line. The print stops at the limit and then says how many lines it left out
# (B6413 (3)).
import sys, re, math
L13, L12, LOW, PROG = sys.argv[1:5]
LIM = int(sys.argv[5]) if len(sys.argv) > 5 else 40
lines = []
def out(s): lines.append(s)
def rd(p): return open(p, errors='replace').read().split('\n')
a13, a12 = rd(L13), rd(L12)
def rows(a):
    r = []
    for s in a:
        m = re.match(r'\s*([✓×])\s+browser\s+(.*)$', s)
        if m: r.append((m.group(1), re.sub(r'\s+\d+(\.\d+)?\s*m?s\s*$', '', m.group(2))))
    return r
def tests(a):
    t = [s.strip() for s in a if re.match(r'\s*Tests\s', s)]
    return t[-1] if t else 'no Tests line'
r13, r12 = rows(a13), rows(a12)
red13 = [i + 1 for i, (m, _) in enumerate(r13) if m == '×']; red12 = [i + 1 for i, (m, _) in enumerate(r12) if m == '×']
same = len(r13) == len(r12) and all(x == y for x, y in zip(r13, r12))
out('D1 (forecast: 8 failed, 8 passed; every row keeps its state; no red row new): c113 "%s"; c112 "%s"; rows read %d and %d; red by place in the file c113 %s, c112 %s; marks and titles the same row by row: %s -> %s' % (tests(a13), tests(a12), len(r13), len(r12), red13, red12, 'yes' if same else 'NO', 'HELD' if same and red13 == [1, 5, 7, 8, 9, 12, 13, 15] and '8 failed | 8 passed' in tests(a13) else 'MISSED'))
def scr(a): return [s for s in a if '[mouthpage SCRATCH' in s]
s13, s12 = scr(a13), scr(a12)
new = [s for s in s13 if ': c113 ' in s]; old13 = [s for s in s13 if ': c113 ' not in s]
back = sum(1 for s in s12 if s in set(old13))
out('D2 (forecast: c112\'s 40 print lines come back to the letter; the new lines are the print\'s own): scratch print lines c112 %d, c113 %d of which new (c113 ...) %d; of c112\'s %d, %d stand in c113 to the letter; c113\'s old lines not in c112: %d -> %s' % (len(s12), len(s13), len(new), len(s12), back, sum(1 for s in old13 if s not in set(s12)), 'HELD' if back == len(s12) and len(old13) == len(s12) else 'MISSED' + (' (c112 holds %d, not 40)' % len(s12) if len(s12) != 40 else '')))
if len(s12) != 40 and back == len(s12): out('   the count: my words said 40 lines; the log holds %d. The number in my words was wrong; a miss of mine.' % len(s12))
head = [s for s in new if 'c113 the teeth\'s px, head line' in s]; summ = [s for s in new if 'c113 the sum' in s]; fail = [s for s in new if 'c113 the print failed' in s]
if fail: out('THE PRINT FAILED: ' + fail[0].split('c113 the print failed')[1][:300])
draws = {}
if head:
    for m in re.finditer(r'(\d+) (\S+) \(shape steps of its normals: (\d+), stored normals: (yes|no)\)', head[0]): draws[int(m.group(1))] = (m.group(2), int(m.group(3)), m.group(4))
px = {}
for s in new:
    if 'c113 px: ' not in s: continue
    for tok in s.split('c113 px: ')[1].split(' '):
        m = re.match(r'^(-?\d+),(\d+):([\d.]+),([\d.]+),(-|(\d+),(\d+),([\d.?]+)(o?))$', tok)
        if not m: continue
        px[(int(m.group(1)), int(m.group(2)))] = (float(m.group(3)), float(m.group(4)), None if m.group(5) == '-' else int(m.group(6)), None if m.group(5) == '-' else int(m.group(7)), None if m.group(5) == '-' or m.group(8) == '?' else float(m.group(8)), m.group(9) == 'o')
n = len(px); colsN = len({k[0] for k in px})
tu = [k for k, v in draws.items() if v[0].startswith('teeth_upper')]
by = {}
for v in px.values(): by[v[2]] = by.get(v[2], 0) + 1
onT = [v for v in px.values() if v[2] in tu]
out('D3 (forecast: 2379 px in 132 columns; 0.95 or more on a triangle of the teeth_upper draw): %d px in %d columns; by draw: %s; on teeth_upper %d = %.3f -> %s' % (n, colsN, ', '.join('%s %d' % (draws.get(k, ('nothing drawn by the sums',))[0] if k is not None else 'nothing drawn by the sums', c) for k, c in sorted(by.items(), key=lambda q: -q[1])), len(onT), len(onT) / n if n else 0, 'HELD' if n == 2379 and colsN == 132 and n and len(onT) / n >= 0.95 else 'MISSED'))
def stats(pts):
    m = len(pts)
    if m < 3: return None
    mx = sum(p[0] for p in pts) / m; my = sum(p[1] for p in pts) / m
    sxx = sum((p[0] - mx) ** 2 for p in pts); syy = sum((p[1] - my) ** 2 for p in pts); sxy = sum((p[0] - mx) * (p[1] - my) for p in pts)
    if sxx <= 0 or syy <= 0: return None
    b = sxy / sxx; a_ = my - b * mx; r = sxy / math.sqrt(sxx * syy)
    sd = math.sqrt(max(0.0, sum((p[1] - a_ - b * p[0]) ** 2 for p in pts) / m))
    return m, mx, my, a_, b, r, sd
pts = [((1 + math.cos(math.radians(v[4]))) / 2, v[0] / v[1]) for v in onT if v[4] is not None and v[1] > 0]
st = stats(pts)
if st: out('D4 (forecast: Lum as lit over the paint alone follows the stored normal\'s sky share with r of 0.60 or more): over %d px on teeth_upper, mean sky share %.3f, mean lit over paint %.3f, r %.2f -> %s' % (st[0], st[1], st[2], st[5], 'HELD' if st[5] >= 0.60 else 'MISSED'))
else: out('D4: no px to sum -> MISSED')
ml = sum(v[0] for v in px.values()) / n if n else 0; mp = sum(v[1] for v in px.values()) / n if n else 0
out('D5 (forecast: mean Lum as lit over those px 170 within 1): by the px %.2f as lit, %.2f with the paint alone, lit over paint of the means %.3f; the page\'s own sum line: %s -> %s' % (ml, mp, ml / mp if mp else 0, (summ[0].split('c113 the sum: ')[1][:330] if summ else 'not in the log'), 'HELD' if abs(ml - 170) <= 1 else 'MISSED'))
low = open(LOW).read().strip() if LOW else '?'
mems = [int(m) for m in re.findall(r'memory (\d+)', open(PROG).read())]
lowN = int(re.match(r'(\d+)', low).group(1)) if re.match(r'(\d+)', low) else -1
out('D6 (forecast: lowest disk 3,150 MB or more; memory over 6,000 MB): lowest disk %s; memory at the chain\'s reads %s -> %s' % (low, mems, 'HELD' if lowN >= 3150 and mems and min(mems) > 6000 else 'MISSED'))
out('D7 (forecast: teeth_upper holds 0 shape steps of its normals): %s -> %s' % ('; '.join('%s %d' % (draws[k][0], draws[k][1]) for k in sorted(draws)), 'HELD' if tu and all(draws[k][1] == 0 for k in tu) else 'MISSED'))
if st:
    out('THE TEETH\'S OWN LINE OF LIGHT ON SKY SHARE (least squares over the %d px on teeth_upper): lit over paint = %.3f + %.3f x share; r %.2f; the px stand off the line by %.3f (root of the mean square). The lip\'s line of c112w for comparison: 0.671 + 0.589 x share, r 0.98 over 21 rows.' % (st[0], st[3], st[4], st[5], st[6]))
    # by fifths of the share
    ps = sorted(pts); k5 = len(ps) // 5
    out('   by fifths of the share (mean share: mean lit over paint, px): ' + ' | '.join('%.2f: %.3f, %d' % (sum(p[0] for p in g) / len(g), sum(p[1] for p in g) / len(g), len(g)) for g in [ps[i * k5:(i + 1) * k5 if i < 4 else len(ps)] for i in range(5)] if g))
    # by picture row and by column thirds
    rowsY = {}
    for (bx, y), v in px.items():
        if v[2] in tu and v[4] is not None and v[1] > 0: rowsY.setdefault(y, []).append(((1 + math.cos(math.radians(v[4]))) / 2, v[0] / v[1]))
    sr = stats([(sum(p[0] for p in g) / len(g), sum(p[1] for p in g) / len(g)) for g in rowsY.values() if len(g) >= 20])
    if sr: out('   by picture row (rows of 20 px or more, %d rows): lit over paint = %.3f + %.3f x share, r %.2f' % (sr[0], sr[3], sr[4], sr[5]))
    oc = sum(1 for v in px.values() if v[5]); ang = [v[4] for v in onT if v[4] is not None]
    out('   the stored normal\'s angle with straight up over the teeth_upper px: mean %.1f, least %.1f, most %.1f degrees; px outside his top lamp\'s cone: %d of %d' % (sum(ang) / len(ang), min(ang), max(ang), oc, n))
    # Lum with the paint alone: does it vary?
    pv = [v[1] for v in onT]; lv = [v[0] for v in onT]
    out('   over the teeth_upper px: Lum with the paint alone %.1f to %.1f (mean %.1f); as lit %.1f to %.1f (mean %.1f)' % (min(pv), max(pv), sum(pv) / len(pv), min(lv), max(lv), sum(lv) / len(lv)))
out('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.')
for s in lines[:LIM]: print(s[:900] + (' ...[%d letters left out]' % (len(s) - 900) if len(s) > 900 else ''))
print('(%d lines left out of %d; limit %d)' % (max(0, len(lines) - LIM), len(lines), LIM))
