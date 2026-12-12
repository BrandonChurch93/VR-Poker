# c221.py <print limit> <label>  -- B7017 (2) (3), by file, no start: from my two kept number files, for each corner on
# each tier, three counts that change nothing:
#  HIS ROW AS HE WROTE IT (corner_pit.py of agent/head-donnie-second, a362668c): the box x from cx - 6 to cx + 3 (mirrored
#   at the left), y from cy - 1 to cy + 4; px under Lum 40 that are the mouth's piece. The part is told here by my parts'
#   picture, not by his trace of triangles; the camera is my page's.
#  WORDING ONE: px of the mouth's piece under Lum 40 outward of the corner point's column: in the box (its 3 outward
#   columns), on the box's rows to the patch's edge, and on all rows of the patch.
#  WORDING TWO: px of the mouth's piece under Lum 40 outward of the hollow's own outermost column, on all rows of the
#   patch and on the box's rows (there the hollow's outermost column on those rows).
# It is a read. No test, no bar, no list changes. It names no value for any file and calls nothing MET.
import json, sys, os
lim = int(sys.argv[1]); label = sys.argv[2]; D = '/tmp/l99'; DARK = 40; PIECE = {1, 2, 3, 4, 6}
out = []; P = out.append
P('c221.py: label %s. Dark is Lum under %d. The piece: hollow, gums, lower teeth, tongue, upper teeth. Each count is given as px of the piece / of them dark / of the dark, hollow.' % (label, DARK))
tot = {}
for tier in ('film', 'rough'):
    f = '%s/%s.%s.json' % (D, label, tier)
    if not os.path.exists(f): P('%s: NO FILE %s' % (tier, f)); continue
    j = json.load(open(f)); h = j['hold']; c2 = h['c218']
    for n, pit in enumerate(h['pits']):
        pa = c2['patches'][n]; X0, X1, Y0, Y1 = pa['X0'], pa['X1'], pa['Y0'], pa['Y1']; w = X1 - X0 + 1
        px = [(x, y, int(pa['k'][(y - Y0) * w + (x - X0)]), pa['L'][(y - Y0) * w + (x - X0)] / 10.0) for y in range(Y0, Y1 + 1) for x in range(X0, X1 + 1)]
        s = 1 if n == 0 else -1; cx = pa['cx']; x0, y0, x1, y1 = pit['box']
        def c(sel):
            v = [q for q in px if q[2] in PIECE and sel(q)]; d = [q for q in v if q[3] < DARK]
            return '%d / %d / %d' % (len(v), len(d), sum(1 for q in d if q[2] == 1)), len(d)
        inbox = lambda q: x0 <= q[0] <= x1 and y0 <= q[1] <= y1
        rows = lambda q: y0 <= q[1] <= y1
        hol = [q for q in px if q[2] == 1]; hx = (max if s > 0 else min)(q[0] for q in hol) if hol else None
        holr = [q for q in hol if rows(q)]; hxr = (max if s > 0 else min)(q[0] for q in holr) if holr else None
        his, nhis = c(inbox)
        a1, n1 = c(lambda q: inbox(q) and (q[0] - cx) * s > 0); a2, n2 = c(lambda q: rows(q) and (q[0] - cx) * s > 0); a3, n3 = c(lambda q: (q[0] - cx) * s > 0)
        b1, m1 = c(lambda q: hx is not None and (q[0] - hx) * s > 0) if hx is not None else ('no hollow in the patch', None)
        b2, m2 = c(lambda q: rows(q) and (q[0] - hxr) * s > 0) if hxr is not None else ('no hollow on the box\'s rows', None)
        tot[(tier, n)] = (nhis, n1, n2, n3, m1, m2)
        P('%s, %s: point\'s column %d; box x %d to %d, y %d to %d; the hollow\'s outermost column %s on all rows, %s on the box\'s rows' % (tier, pit['side'], cx, x0, x1, y0, y1, hx, hxr))
        P('   HIS ROW AS WRITTEN, the whole box: %s (the test\'s own count %d)' % (his, pit['darkPiece']))
        P('   WORDING ONE, outward of the point\'s column: in the box %s; on the box\'s rows to the patch\'s edge %s; on all rows of the patch %s' % (a1, a2, a3))
        P('   WORDING TWO, outward of the hollow\'s own outermost column: on all rows of the patch %s; on the box\'s rows %s' % (b1, b2))
order = [('film', 0), ('film', 1), ('rough', 0), ('rough', 1)]
if all(k in tot for k in order):
    nm = ['his row as written, the box', 'wording one in the box', 'wording one on the box\'s rows', 'wording one on all rows', 'wording two on all rows', 'wording two on the box\'s rows']
    P('THE DARK PX OF THE PIECE, in the order film right, film left, rough right, rough left:')
    for i, t in enumerate(nm): P('   %s: %s' % (t, ', '.join(str(tot[k][i]) for k in order)))
P('Read only. Nothing started. Nothing deleted. No test, no bar, no list changes. It names no value for any file and calls nothing MET.')
P('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;')
P('   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
open('%s/c221py.%s.full.txt' % (D, label), 'w').write('\n'.join(out) + '\n')
for l in out[:lim]: print(l[:230])
print('(%d lines left out of %d; limit %d)' % (max(0, len(out) - lim), len(out), lim))
