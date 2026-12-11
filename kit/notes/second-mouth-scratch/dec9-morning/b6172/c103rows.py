# reads c103's kept print at rest: from the column-by-column line at the cuts of 127 and 194 it reckons, by the test's own sums
# (mouthpage lines 481 to 545, 616 to 620, 701, 745 to 752 and the rows' lines 772 to 910), what each of the nine rows that read
# the outline's columns would print: rows 1, 3, 4, 5, 6, 9, 10, 11, 14. Makes nothing, draws nothing, changes no file, moves no bar.
# Usage: c103rows.py <log>            the whole read (needs c103's lines)
#        c103rows.py <log> edge       only the check of the edge's sums against a log's own "lower edge by column" line
# THE CHECK, seen first: at the cut of 127 every number must equal what the same log's own rows printed. If one differs, the 194
# numbers are printed under the words NOT TO BE LEANED ON.
import re, sys, math
X0, Y0 = 642, 443
def jsround(v): return math.floor(v + 0.5)
def fx(v, d=1): return float(('%.' + str(d) + 'f') % (v + 1e-12))
def edge(xs, ends):
    n = len(xs); level = 0; fromx = 0; runy = 0; lows = []; i = 0
    while i < n:
        j = i
        while j + 1 < n and xs[j + 1] == xs[j] + 1 and ends[j + 1] == ends[i]: j += 1
        if j - i + 1 > level: level, fromx, runy = j - i + 1, xs[i], ends[i]
        if i > 0 and j + 1 < n and ends[i - 1] < ends[i] and ends[j + 1] < ends[i]: lows.append((xs[i], xs[j], ends[i]))
        i = j + 1
    steps = [(xs[i], ends[i] - ends[i - 1]) for i in range(1, n) if xs[i] == xs[i - 1] + 1 and ends[i] != ends[i - 1]]
    outer = max(1, jsround(n * 0.08)); first, last = xs[0], xs[-1]
    points = [l for l in lows if l[1] - l[0] + 1 <= 4 and l[0] >= first + outer and l[1] <= last - outer]
    big = [t for t in steps if abs(t[1]) >= 3 and t[0] - 1 >= first + outer and t[0] <= last - outer]
    return dict(level=level, fromx=fromx - X0, y=runy - Y0, lows=len(lows), steps=len(big), points=len(points), largest=max([abs(t[1]) for t in steps] or [0]), outer=outer)
def rows(cols):
    xs = [c[0] for c in cols]; n = len(cols)
    tall = [c[2] - c[1] + 1 for c in cols]; s = [c[3] for c in cols]
    six, thr, out8 = jsround(n / 6), jsround(n / 3), max(1, jsround(n * 0.08))
    def band(a, b): px = sum(tall[a:b]); return (sum(s[a:b]) / max(1, px), px / max(1, b - a))
    L, R, M = band(0, six), band(n - six, n), band(thr, n - thr); LO, RO = band(0, out8), band(n - out8, n)
    def few(a): cc = list(range(a, a + 5)); return sum(s[k] / tall[k] for k in cc) / 5
    lo, li, ro, ri = fx(few(0)), fx(few(20)), fx(few(n - 5)), fx(few(n - 5 - 20))
    e = edge(xs, [c[2] for c in cols])
    out = dict(columns=n, first=xs[0], last=xs[-1], px=sum(tall),
        r1=sum(c[4] for c in cols), r1cols=sum(1 for c in cols if c[4]), r1tall=max(c[4] for c in cols),
        r3=(fx(L[0]), fx(R[0]), fx(M[0])), r5=(fx(L[1]), fx(R[1]), fx(M[1])), r9=(fx(LO[1]), fx(RO[1])), r6=(lo, li, ro, ri),
        r14=sum(c[5] for c in cols), edge=e)
    out['r3r'] = (fx(out['r3'][0] / max(1, out['r3'][2]), 3), fx(out['r3'][1] / max(1, out['r3'][2]), 3))
    out['r5r'] = (fx(out['r5'][0] / max(1, out['r5'][2]), 3), fx(out['r5'][1] / max(1, out['r5'][2]), 3))
    out['r9r'] = (fx(out['r9'][0] / max(1, out['r5'][2]), 3), fx(out['r9'][1] / max(1, out['r5'][2]), 3))
    out['r6r'] = (fx(lo / max(1, li), 3), fx(ro / max(1, ri), 3))
    return out
def passes(o):
    return {1: o['r1'] <= 0, 3: o['r3r'][0] <= 0.84 and o['r3r'][1] <= 0.72, 4: o['edge']['level'] <= 14,
            5: o['r5r'][0] <= 0.61 and o['r5r'][1] <= 0.76, 6: o['r6r'][0] <= 0.78 and o['r6r'][1] <= 0.75,
            9: abs(o['r9r'][0] - 0.39) <= 0.06 and abs(o['r9r'][1] - 0.64) <= 0.06, 10: 6 <= o['edge']['lows'] <= 8,
            11: o['edge']['steps'] == 0 and o['edge']['points'] == 0, 14: o['r14'] <= 0}
log = open(sys.argv[1]).read().split('\n')
def line(start):
    hit = [x for x in log if x.startswith(start)]
    return hit[0] if hit else ''
def num(pattern, text, cast=float):
    m = re.search(pattern, text)
    return tuple(cast(v) for v in m.groups()) if m else None
# what the log's own rows printed
own = {}
t = line('[mouthpage] film lower edge on'); own['level'] = num(r'longest level run (\d+) px \(x (\d+) to \d+, y (\d+)\), (\d+) low points', t, int)
t = line('[mouthpage] film steps and points'); own['steps'] = num(r'(\d+) steps of 3 px or more.*?; (\d+) low points of 4 columns or fewer.*the largest step of the whole edge (\d+) px', t, int)
t = line('[mouthpage] film lower edge by column'); own['ends'] = [int(v) + Y0 for v in t.split('in each column: ')[1].split()] if t else []
own['from'] = num(r'from x (\d+), the last', t, int)
if len(sys.argv) > 2 and sys.argv[2] == 'edge':
    xs = [own['from'][0] + X0 + k for k in range(len(own['ends']))]
    e = edge(xs, own['ends'])
    print('edge check on the log\'s own line of %d columns: reckoned level run %d from x %d at y %d, %d low points, %d steps, %d points, largest step %d; the log printed %s and %s' % (
        len(xs), e['level'], e['fromx'], e['y'], e['lows'], e['steps'], e['points'], e['largest'], own['level'], own['steps']))
    print('EDGE CHECK %s' % ('HOLDS' if (e['level'], e['fromx'], e['y'], e['lows']) == own['level'] and (e['steps'], e['points'], e['largest']) == own['steps'] else 'FAILS'))
    sys.exit(0)
c = line('[mouthpage SCRATCH c103 columns] film')
if not c:
    print('no c103 column line in this log'); sys.exit(0)
print(line('[mouthpage SCRATCH c103] film')[:1500])
cut = {}
for part in c.split('): ', 1)[1].split(' | '):
    k, body = part.split(': ', 1)
    cut[int(k.split()[1])] = [tuple(float(v) if '.' in v else int(v) for v in col.split()) for col in body.split(', ')]
A, B = rows(cut[127]), rows(cut[194])
t = line("Donnie film, the page's still"); o1 = num(r'upper row (\d+) columns, x (\d+) to (\d+), outline (\d+) px.*?tooth tops (\d+) px in (\d+) columns, the tallest run (\d+) px', t, int)
t = [x for x in log if x.startswith("Donnie film, the page's still") and 'the ends of his upper row' in x][0]
o3 = num(r'left ([\d.]+), right ([\d.]+), middle ([\d.]+): ([\d.]+) and ([\d.]+) of the middle', t)
t = line("[mouthpage] film ends' height"); o5 = num(r"left ([\d.]+) px, right ([\d.]+) px, middle ([\d.]+) px: ([\d.]+) and ([\d.]+) of the middle", t)
t = line('[mouthpage] film outer 8 in 100'); o9 = num(r'columns ([\d.]+) and ([\d.]+) px against the middle\'s [\d.]+ px: ([\d.]+) and ([\d.]+)', t)
t = line('[mouthpage] film fall into the corners'); o6 = num(r'left ([\d.]+) over ([\d.]+), right ([\d.]+) over ([\d.]+): ([\d.]+) and ([\d.]+)', t)
t = line("[mouthpage] film outline's px outside his head"); o14 = num(r': (\d+) px in (\d+) columns', t, int)
checks = [
 ('row 1 and the outline', (A['columns'], A['first'], A['last'], A['px'], A['r1'], A['r1cols'], A['r1tall']), o1),
 ('row 3', A['r3'] + A['r3r'], o3), ('row 5', A['r5'] + A['r5r'], o5), ('row 9', A['r9'] + A['r9r'], o9),
 ('row 6', A['r6'] + A['r6r'], o6), ('row 14', (A['r14'],), o14[:1] if o14 else None),
 ('rows 4 and 10', (A['edge']['level'], A['edge']['fromx'], A['edge']['y'], A['edge']['lows']), own['level']),
 ('row 11', (A['edge']['steps'], A['edge']['points'], A['edge']['largest']), own['steps'])]
bad = 0
print('THE CHECK, seen first: at the cut of 127, what this tool reckons from the columns against what the log\'s own rows printed')
for name, mine, theirs in checks:
    same = theirs is not None and len(mine) == len(theirs) and all(abs(p - q) < 1e-9 for p, q in zip(mine, theirs))
    bad += 0 if same else 1
    print('  %s: reckoned %s; printed %s: %s' % (name, mine, theirs, 'the same' if same else 'DIFFERS'))
print('CHECK %s (%d of %d differ)' % ('HOLDS' if not bad else 'FAILS', bad, len(checks)))
if bad: print('WHAT FOLLOWS IS NOT TO BE LEANED ON: the check failed.')
pa, pb = passes(A), passes(B)
def say(o):
    return {1: '%d px in %d columns, tallest %d' % (o['r1'], o['r1cols'], o['r1tall']),
            3: 'light %s, %s, %s: %s and %s' % (o['r3'] + o['r3r']), 4: 'level run %d px' % o['edge']['level'],
            5: 'height %s, %s, %s px: %s and %s' % (o['r5'] + o['r5r']), 6: 'light %s over %s, %s over %s: %s and %s' % (o['r6'] + o['r6r']),
            9: 'outer %s and %s px: %s and %s' % (o['r9'] + o['r9r']), 10: '%d low points' % o['edge']['lows'],
            11: '%d steps, %d points' % (o['edge']['steps'], o['edge']['points']), 14: '%d px' % o['r14']}
sa, sb = say(A), say(B)
print('the outline: at 127 %d columns x %d to %d, %d px; at 194 %d columns x %d to %d, %d px' % (A['columns'], A['first'], A['last'], A['px'], B['columns'], B['first'], B['last'], B['px']))
print('row | at the cut of 127 | at the cut of 194 | passes its bar as written at 127, at 194 | keeps its colour at either cut')
for k in (1, 3, 4, 5, 6, 9, 10, 11, 14):
    print('%2d | %s | %s | %s, %s | %s' % (k, sa[k], sb[k], 'yes' if pa[k] else 'no', 'yes' if pb[k] else 'no', 'keeps' if pa[k] == pb[k] else 'DOES NOT KEEP'))
over = [(c[0], c[6], c[2] - c[1] + 1) for c in cut[194] if c[6] != c[2] - c[1] + 1]
print('columns at 194 whose px over the cut do not hang together in one run: %d' % len(over))
d = {c[0]: c for c in cut[127]}
short = [d[c[0]][2] - d[c[0]][1] - (c[2] - c[1]) for c in cut[194]]
print('columns shorter at 194 by 0, 1, 2, 3, 4 or more px: %s; top lower in %d columns, end higher in %d' % (
    [sum(1 for v in short if v == k) for k in range(4)] + [sum(1 for v in short if v >= 4)],
    sum(1 for c in cut[194] if c[1] > d[c[0]][1]), sum(1 for c in cut[194] if c[2] < d[c[0]][2])))
