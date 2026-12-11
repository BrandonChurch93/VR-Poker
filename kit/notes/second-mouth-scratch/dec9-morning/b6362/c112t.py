#!/usr/bin/env python3
# c112t.py <mp.base.ts> <c112g.py> <glb> <c112 log> <lights copy>: two reads at rest, no draw.
# (a) Where the branch's own page test reads a dark cut: each code line (not a comment) that names a.dark, DARK or
#     HOLD_DARK, with which of the two page reads it stands in (the peak's, the hold's), so a paper can say which rows a
#     lighter hollow could reach.
# (b) The count left open in c112g's check line: of the 396 px, how many have the file's flat normal more than 5 and
#     more than 30 degrees apart from the print's angle with straight up, and where they stand.
import contextlib, io, re, runpy, sys
import numpy as np

ts, g_py, glb, log, lights = sys.argv[1:6]
L = open(ts).read().split('\n')
ev = [i + 1 for i, s in enumerate(L) if 'page.evaluate(' in s]
closes = [i + 1 for i, s in enumerate(L) if re.search(r'dark: (DARK|HOLD_DARK)\b', s)]
print('(a) page reads opened on lines %s; their arguments name the cut on lines %s: %s' % (
    ev, closes, '; '.join('%d: %s' % (i, re.search(r'dark: (\w+)', L[i - 1]).group(1)) for i in closes)))
for name in ('DARK', 'LIT', 'HOLD_DARK'):
    for i, s in enumerate(L):
        g = re.match(r'\s*const %s = ([\d.]+);' % name, s)
        if g: print('(a) line %d: const %s = %s' % (i + 1, name, g.group(1)))
rows = []
for i, s in enumerate(L):
    t = s.strip()
    if t.startswith('//') or t.startswith('*') or t.startswith('/**'): continue
    if re.search(r'\ba\.dark\b|\bdark\)|, dark\b|< dark\b|>= dark\b', s) and 'console.log' not in s and 'expect(' not in s:
        blk = min(c for c in closes if c >= i + 1) if any(c >= i + 1 for c in closes) else 0
        # the nearest comment line above, as the reader's hint of what the lines are for
        j = i
        while j > 0 and not L[j].strip().startswith('//'): j -= 1
        rows.append((i + 1, blk, L[j].strip()[:120]))
for ln, blk, hint in rows:
    cut = re.search(r'dark: (\w+)', L[blk - 1]).group(1) if blk else '?'
    print('(a) line %d reads the cut %s; the comment above it: %s' % (ln, cut, hint))
print('(a) lines that read the cut: %d; under DARK %d, under HOLD_DARK %d' % (
    len(rows), sum(1 for r in rows if r[1] and 'dark: DARK' in L[r[1] - 1]),
    sum(1 for r in rows if r[1] and 'dark: HOLD_DARK' in L[r[1] - 1])))
# (b)
sys.argv = [g_py, glb, ts, log, lights]
buf = io.StringIO()
with contextlib.redirect_stdout(buf):
    G = runpy.run_path(g_py)
px, up = G['px'], np.array(G['upchk'])
print('(b) px %d; the flat normal against the print apart: mean %.1f degrees, most %.1f; over 1 degree %d px, over 5 '
      'degrees %d px, over 30 degrees %d px' % (len(px), up.mean(), up.max(), int((up > 1).sum()), int((up > 5).sum()),
                                                 int((up > 30).sum())))
print('(b) a px record holds: %s' % ', '.join(sorted(k for k in px[0] if not isinstance(px[0][k], (list, np.ndarray)))))
for k in np.where(up > 5)[0][:20]:
    d = px[int(k)]
    print('(b)   px %s: apart %.1f degrees; least point %s; marks %s; left over %.2f mm; candidates %s' % (
        ', '.join('%s %s' % (q, d[q]) for q in ('x', 'y', 'col', 'row', 'k') if q in d), up[k], d.get('point'),
        d.get('marks'), d.get('res', float('nan')), d.get('cands')))
print('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with '
      'the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.')
