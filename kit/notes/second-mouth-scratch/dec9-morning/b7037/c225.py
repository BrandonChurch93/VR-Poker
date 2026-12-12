# c225.py <print limit> <label>  -- B7037 (3) and (4), by file after the one start: from <label>.trial.json and <label>.copy.json
# (my page tool's answers on the film tier with the trial 6a754a5a and the copy 561730da handed to the page), for each corner:
#  THE ROW'S NUMBER: px of the box under Lum 40 that the parts' picture gives to the mouth's piece (as the kept test counts it).
#  WORDING ONE: px of the piece under Lum 40 outward of the corner point's column: in the box, on the box's rows, on all rows of the patch.
#  WORDING TWO: px of the piece under Lum 40 outward of the hollow's own outermost column: on all rows of the patch, on the box's rows.
#  THE SECOND LIMIT'S COUNT (B7037 (4); line 2973 of the other builder's test): px of the hollow or the gums in the box, dark or not.
#   The limit asks it at the picture's right corner; the left is printed beside.
#  BY COLUMN of the box: hollow px in each column, from the outermost column inward.
# It is a read. No test, no bar, no list changes. It names no value for any file and calls nothing MET.
import json, sys, os
lim = int(sys.argv[1]); label = sys.argv[2]; D = '/tmp/l99'; DARK = 40; PIECE = {1, 2, 3, 4, 6}
NAMES = {0: "none of his head's draws", 1: 'hollow', 2: 'gums', 3: 'lower teeth', 4: 'tongue', 5: 'another draw of his head', 6: 'upper teeth', 7: 'skin'}  # B7055 (4): the names as PART_NAMES of my made tool has them; the print of 8:46 AM called the skin "part 7"
out = []; P = out.append
P('c225.py: label %s. Dark is Lum under %d. A count of the piece is given as px of the piece / of them dark / of the dark, hollow.' % (label, DARK))
tot = {}
for name in ('trial', 'copy'):
    f = '%s/%s.%s.json' % (D, label, name)
    if not os.path.exists(f): P('%s: NO FILE %s' % (name, f)); continue
    j = json.load(open(f)); h = j['hold']; c2 = h['c218']
    P('%s: %s; tier %s; read in %s ms; loop points %s' % (name, j.get('head'), j.get('tier'), j.get('ms'), h.get('loopPoints')))
    for n, pit in enumerate(h['pits']):
        pa = c2['patches'][n]; X0, X1, Y0, Y1 = pa['X0'], pa['X1'], pa['Y0'], pa['Y1']; w = X1 - X0 + 1
        px = [(x, y, int(pa['k'][(y - Y0) * w + (x - X0)]), pa['L'][(y - Y0) * w + (x - X0)] / 10.0) for y in range(Y0, Y1 + 1) for x in range(X0, X1 + 1)]
        s = 1 if n == 0 else -1; cx = pa['cx']; x0, y0, x1, y1 = pit['box']
        def c(sel):
            v = [q for q in px if q[2] in PIECE and sel(q)]; d = [q for q in v if q[3] < DARK]
            return '%d / %d / %d' % (len(v), len(d), sum(1 for q in d if q[2] == 1)), len(d), d
        inbox = lambda q: x0 <= q[0] <= x1 and y0 <= q[1] <= y1
        rows = lambda q: y0 <= q[1] <= y1
        hol = [q for q in px if q[2] == 1]; hx = (max if s > 0 else min)(q[0] for q in hol) if hol else None
        holr = [q for q in hol if rows(q)]; hxr = (max if s > 0 else min)(q[0] for q in holr) if holr else None
        row, nrow, _ = c(inbox)
        a1, n1, _ = c(lambda q: inbox(q) and (q[0] - cx) * s > 0); a2, n2, _ = c(lambda q: rows(q) and (q[0] - cx) * s > 0); a3, n3, d3 = c(lambda q: (q[0] - cx) * s > 0)
        b1, m1, _ = c(lambda q: (q[0] - hx) * s > 0) if hx is not None else ('no hollow in the patch', None, [])
        b2, m2, _ = c(lambda q: rows(q) and (q[0] - hxr) * s > 0) if hxr is not None else ('no hollow on the box\'s rows', None, [])
        box = [q for q in px if inbox(q)]
        by = {}
        for q in box: by[q[2]] = by.get(q[2], 0) + 1
        hg = [q for q in box if q[2] in (1, 2)]
        cols = range(x1, x0 - 1, -1) if s > 0 else range(x0, x1 + 1)
        tot[(name, n)] = (nrow, n1, n2, n3, m1, m2, len(hg))
        P('%s, %s: point %s, its column %d; box x %d to %d, y %d to %d; patch x %d to %d, y %d to %d; the hollow\'s outermost column %s on all rows, %s on the box\'s rows' % (name, pit['side'], pit.get('point'), cx, x0, x1, y0, y1, X0, X1, Y0, Y1, hx, hxr))
        P('   THE BOX BY PART: %s' % ', '.join('%s %d' % (NAMES.get(k, 'part %d' % k), v) for k, v in sorted(by.items())))
        P('   THE ROW\'S NUMBER, the whole box: %s (the tool\'s own count %d)' % (row, pit['darkPiece']))
        P('   WORDING ONE, outward of the point\'s column: in the box %s; on the box\'s rows to the patch\'s edge %s; on all rows of the patch %s%s' % (a1, a2, a3, ('; those px (x,y part): ' + ' '.join('%d,%d %s' % (q[0], q[1], NAMES.get(q[2], q[2])) for q in d3[:14])) if d3 else ''))
        P('   WORDING TWO, outward of the hollow\'s own outermost column: on all rows of the patch %s; on the box\'s rows %s' % (b1, b2))
        P('   THE SECOND LIMIT\'S COUNT, hollow or gums in the box, dark or not: %d (hollow %d, gums %d), of them dark %d%s' % (len(hg), by.get(1, 0), by.get(2, 0), sum(1 for q in hg if q[3] < DARK), '' if n == 0 else '; the limit asks the right corner alone'))
        P('   BY COLUMN of the box from the outermost inward, hollow px (column:px): %s' % ' '.join('%d:%d' % (x, sum(1 for q in box if q[0] == x and q[2] == 1)) for x in cols))
order = [('trial', 0), ('trial', 1), ('copy', 0), ('copy', 1)]
if all(k in tot for k in order):
    nm = ['the row\'s number, the box', 'wording one in the box', 'wording one on the box\'s rows', 'wording one on all rows', 'wording two on all rows', 'wording two on the box\'s rows', 'the second limit\'s count (hollow or gums in the box, dark or not)']
    P('IN THE ORDER trial right, trial left, copy right, copy left (dark px of the piece, but for the last line):')
    for i, t in enumerate(nm): P('   %s: %s' % (t, ', '.join(str(tot[k][i]) for k in order)))
P('Read only. Nothing started. Nothing deleted. No test, no bar, no list changes. It names no value for any file and calls nothing MET.')
P('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;')
P('   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
open('%s/c225py.%s.full.txt' % (D, label), 'w').write('\n'.join(out) + '\n')
for l in out[:lim]: print(l[:260])
print('(%d lines left out of %d; limit %d)' % (max(0, len(out) - lim), len(out), lim))
