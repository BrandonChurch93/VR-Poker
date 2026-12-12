#!/usr/bin/env python3
# c166.py <base film> <page_c124.film.log> <page_c115.film.log> <page_c114.film.log> <page_c112.film.log> <print limit> <page_c165b.film.log> <page_c165t.film.log> <page_c140.film.log>
# B6814 (c): the reader of the one draw (two page draws: base film, trial film; each with the probe "p4" of c165.build.py).
# By file. No draw, no make. Writes nothing. It meets nothing.
# It runs c156.py to the letter up to its line "res = []" (as c160.py does), for the SAME px c160 scored: rows, the 7 skin px
# of the +x end (box x >= 256) and the 19 of the low end (box x <= 142), Lum by W709 as c125. No number named anew.
# From each log: the blocks "p3 block first", "p4 block control", "p4 block nought" (row 1's block, 132 x 41 px), the probe's
# own p4 lines, the rows' marks. It prints the four cells of the forecast (lines 7 to 10 of b6804.paper.txt, pushed
# 83d1c945) with the forecast's own ranges beside them, the control against the first still, and each px.
import sys, re
import numpy as np
LB, LT, L140 = sys.argv[7], sys.argv[8], sys.argv[9]
SRC6 = open('/tmp/l99/c156.py').read().split('\n')
a6 = [k for k, s in enumerate(SRC6) if s.startswith('import sys')][0]; b6 = [k for k, s in enumerate(SRC6) if s.startswith('res = []')][0]
exec('\n'.join(SRC6[a6:b6]))
def probe(path):
    try: lg = rd(path)
    except Exception as e: return None, []
    return lg, [s.split('] film probe ', 1)[1] for s in lg if '] film probe ' in s]
def block(pr, name):
    m = [re.match(r'^' + re.escape(name) + r': ([0-9a-f]+)$', s) for s in pr]; m = [q for q in m if q and len(q.group(1)) == BW * BH * 6]
    if len(m) != 1: return None, None
    h = m[0].group(1); rgb = np.array([int(h[k:k + 2], 16) for k in range(0, len(h), 2)], dtype=float).reshape(BH, BW, 3)
    return rgb, rgb @ W709
runs = {}
for key, path in (('b', LB), ('t', LT), ('c140', L140)):
    lg, pr = probe(path); runs[key] = dict(lg=lg, pr=pr, rgb={}, ok=lg is not None)
    for nm in ('p3 block first', 'p4 block control', 'p4 block nought'):
        rgb, lum = block(pr, nm); runs[key]['rgb'][nm] = rgb
        if lum is not None: blk[key + '|' + nm] = lum
PLUS = [(x, y) for x, y, r in rows if x >= 256]; LOW = [(x, y) for x, y, r in rows if x <= 142]
def mean(key, nm, sel):
    k = key + '|' + nm
    return float(np.mean([L(k, x, y) for x, y in sel])) if k in blk else None
def cell(v, lo, hi):
    return 'no block' if v is None else '%.1f (forecast %d to %d: %s)' % (v, lo, hi, 'IN' if lo <= v <= hi else 'OUT')
F = dict(b=dict(plus=((52, 56), (35, 47)), low=((56, 60), (40, 52))), t=dict(plus=((41, 45), (41, 45)), low=((126, 132), (105, 122))))
NAME = dict(b='BASE film', t='TRIAL film')
out('px read: +x end %d, low end %d (c160\'s rows); block %d x %d. Old pages at the +x end: c124 base first %.1f; c140 trial first %s' % (
    len(PLUS), len(LOW), BW, BH, float(np.mean([L('first', x, y) for x, y in PLUS])), '%.1f' % mean('c140', 'p3 block first', PLUS) if mean('c140', 'p3 block first', PLUS) is not None else 'no block'))
for key in ('b', 't'):
    r = runs[key]
    if not r['ok']: out('%s: no log' % NAME[key]); continue
    p4 = [s for s in r['pr'] if s.startswith('p4 ') and ' block ' not in s[:12]]
    out('%s: probe lines %d, of them p4 %d' % (NAME[key], len(r['pr']), sum(1 for s in r['pr'] if s.startswith('p4 '))))
    for s in p4:
        if s.startswith('p4 materials') or s.startswith('p4 felt lamp') or s.startswith('p4 no nought') or s.startswith('p4 the probe failed'): out('%s: %s' % (NAME[key], s[:230]))
    for end, sel in (('+x END', PLUS), ('LOW END', LOW)):
        f = F[key]['plus' if end == '+x END' else 'low']; a, c, n = (mean(key, nm, sel) for nm in ('p3 block first', 'p4 block control', 'p4 block nought'))
        out('CELL %s, %s, mean Lum of %d px: as it stands %s; the control %s; at nought %s%s' % (NAME[key], end, len(sel), cell(a, *f[0]), 'no block' if c is None else '%.1f' % c, cell(n, *f[1]),
            '' if a is None or n is None else '; first > nought %+.1f' % (n - a)))
    A, C, N = (r['rgb'][nm] for nm in ('p3 block first', 'p4 block control', 'p4 block nought'))
    def df(P, Q):
        if P is None or Q is None: return 'no block'
        d = np.abs(P - Q).max(axis=2); return '%d of %d px differ, most %d of 255' % (int((d > 0).sum()), d.size, int(d.max()))
    out('%s, row 1\'s whole block: first against control: %s; first against nought: %s; control against nought: %s' % (NAME[key], df(A, C), df(A, N), df(C, N)))
bn = mean('b', 'p4 block nought', PLUS); tf = mean('t', 'p3 block first', PLUS); tn = mean('t', 'p4 block nought', PLUS)
if bn is not None:
    out('THE FORECAST\'S TWO WORDS at the +x end: base at nought %.1f: from 43.3 by %+.1f (FOR the felt if within 5 while the trial does not move), from 53.6 by %+.1f (AGAINST if within 3). The trial moved %s' % (
        bn, bn - 43.3, bn - 53.6, 'no block' if tf is None or tn is None else '%+.1f' % (tn - tf)))
else: out('THE FORECAST\'S TWO WORDS: no nought block of the base; not read')
def marks(lg):
    if lg is None: return 'no log'
    t = [s.strip() for s in lg if re.search(r'^\s*(Test Files|Tests)\s', s)]
    return 'lines with a pass mark %d, with a fail mark %d; %s' % (sum(1 for s in lg if re.search(r'^\s*\u2713 ', s)), sum(1 for s in lg if re.search(r'^\s*(\u00d7|\u2717|FAIL) ', s)), ' | '.join(t)[:150] if t else 'no summary line')
for key, nm in (('b', 'c165b'), ('t', 'c165t'), ('c140', 'c140')): out('MARKS %s: %s' % (nm, marks(runs[key]['lg'])))
for key in ('b', 't'):
    for s in (runs[key]['pr'] if runs[key]['ok'] else []):
        if s.startswith('p4 still') or s.startswith('p4 ') and 'first > nought' in s: out('%s: %s' % (NAME[key], s[:230]))
out('far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
for end, sel in (('+x', PLUS), ('low', LOW)):
    for x, y in sel:
        v = lambda k, nm: '%.0f' % L(k + '|' + nm, x, y) if (k + '|' + nm) in blk else '-'
        out('px %s %d,%d: base first %s control %s nought %s; trial first %s control %s nought %s' % (end, x, y, v('b', 'p3 block first'), v('b', 'p4 block control'), v('b', 'p4 block nought'), v('t', 'p3 block first'), v('t', 'p4 block control'), v('t', 'p4 block nought')))
out('far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
done()
