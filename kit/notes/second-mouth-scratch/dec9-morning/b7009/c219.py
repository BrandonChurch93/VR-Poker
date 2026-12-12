# c219.py <print limit> <label>  -- B7009 (2) (a) (b), by file, no start: reads the two number files my page-reading
# tool kept (<label>.rough.json, <label>.film.json; part and Lum of each px in the patch about each corner point) and
# prints for each corner on each tier, over ALL rows of the patch:
#  (a) the hollow px outward of the corner point's column, and outward of the column of the loop's outermost point;
#  (b) the px under Lum 40 that are not hollow px: skin by itself, each other part of the piece by itself, the rest by
#      itself; their columns and rows; for the dark skin how far each stands from the nearest hollow px and on which side
#      of the hollow's own outermost column; the least Lum of skin in the box and where.
# It is a read. It names no value for any file and calls nothing MET.
import json, sys, os
lim = int(sys.argv[1]); label = sys.argv[2]; D = '/tmp/l99'
DARK = 40; NAMES = {0: "none of his head's draws", 1: 'hollow', 2: 'gums', 3: 'lower teeth', 4: 'tongue', 5: 'another draw of his head', 6: 'upper teeth', 7: 'skin'}
out = []; P = out.append
def span(v): return 'none' if not v else ('%d' % min(v) if min(v) == max(v) else '%d to %d' % (min(v), max(v)))
P('c219.py: the patches of label %s, all rows. Dark is Lum under %d. Outward is to the right at the picture\'s right corner, to the left at its left.' % (label, DARK))
for tier in ('film', 'rough'):
    f = '%s/%s.%s.json' % (D, label, tier)
    if not os.path.exists(f): P('%s: NO FILE %s' % (tier, f)); continue
    j = json.load(open(f)); h = j['hold']; c2 = h['c218']
    for n, pit in enumerate(h['pits']):
        pa = c2['patches'][n]; X0, X1, Y0, Y1 = pa['X0'], pa['X1'], pa['Y0'], pa['Y1']; w = X1 - X0 + 1
        px = [(x, y, int(pa['k'][(y - Y0) * w + (x - X0)]), pa['L'][(y - Y0) * w + (x - X0)] / 10.0) for y in range(Y0, Y1 + 1) for x in range(X0, X1 + 1)]
        s = 1 if n == 0 else -1; cx, cy = pa['cx'], pa['cy']; x0, y0, x1, y1 = pit['box']
        lp = c2['loop']; ext = (max if s > 0 else min)(lp, key=lambda q: q[1]); lx = round(ext[1])
        hol = [(x, y) for x, y, k, L in px if k == 1]
        hx = (max if s > 0 else min)(x for x, y in hol) if hol else None
        P('== %s, %s: patch x %d to %d, y %d to %d (%d px); corner point %d in column %d, row %d; the loop\'s outermost point %d at px %.1f, %.1f, column %d; box x %d to %d, y %d to %d ==' % (
            tier, pit['side'], X0, X1, Y0, Y1, len(px), pit['point'], cx, cy, ext[0], ext[1], ext[2], lx, x0, x1, y0, y1))
        a1 = [(x, y) for x, y in hol if (x - cx) * s > 0]; a2 = [(x, y) for x, y in hol if (x - lx) * s > 0]
        P('   (a) hollow px in the patch %d, its outermost column %s. Outward of the point\'s column %d: %d px (columns %s, rows %s). Outward of the loop\'s outermost point\'s column %d: %d px (columns %s, rows %s).' % (
            len(hol), hx, cx, len(a1), span([p[0] for p in a1]), span([p[1] for p in a1]), lx, len(a2), span([p[0] for p in a2]), span([p[1] for p in a2])))
        dk = [(x, y, k, L) for x, y, k, L in px if L < DARK]
        P('   (b) px under Lum %d in the patch: %d; of them hollow %d; NOT hollow %d: %s' % (DARK, len(dk), sum(1 for q in dk if q[2] == 1), sum(1 for q in dk if q[2] != 1),
            '; '.join('%s %d (columns %s, rows %s)' % (NAMES[k], len(v), span([q[0] for q in v]), span([q[1] for q in v])) for k in (7, 2, 3, 4, 6, 5, 0) for v in [[q for q in dk if q[2] == k]])))
        sk = [q for q in dk if q[2] == 7]
        if sk and hol:
            dist = [min(max(abs(x - a), abs(y - b)) for a, b in hol) for x, y, k, L in sk]
            near = sum(1 for d in dist if d <= 1); mid = sum(1 for d in dist if 2 <= d <= 3); far = [q for q, d in zip(sk, dist) if d >= 4]
            beyond = [q for q in sk if (q[0] - hx) * s > 0]
            P('       the dark skin px by how far the nearest hollow px stands: touching %d; 2 to 3 px %d; 4 px or more %d (columns %s, rows %s, least Lum %s)' % (
                near, mid, len(far), span([q[0] for q in far]), span([q[1] for q in far]), ('%.1f' % min(q[3] for q in far)) if far else 'none'))
            cols = {}
            for q in beyond: cols[q[0]] = cols.get(q[0], 0) + 1
            P('       dark skin px outward of the hollow\'s own outermost column %d: %d (rows %s; least Lum %s); by column: %s' % (
                hx, len(beyond), span([q[1] for q in beyond]), ('%.1f' % min(q[3] for q in beyond)) if beyond else 'none', ' '.join('%d:%d' % (c, cols[c]) for c in sorted(cols)) or 'none'))
        elif sk: P('       dark skin px %d and no hollow px in the patch' % len(sk))
        bsk = sorted([q for q in px if q[2] == 7 and x0 <= q[0] <= x1 and y0 <= q[1] <= y1], key=lambda q: q[3])
        bd = [q for q in bsk if q[3] < DARK]
        if bsk:
            q = bsk[0]; dq = min(max(abs(q[0] - a), abs(q[1] - b)) for a, b in hol) if hol else -1
            P('       in the box: skin px %d, of them dark %d; the least Lum of skin %.1f at px %d, %d, %d px from the nearest hollow px; the dark skin px as column,row:Lum: %s' % (
                len(bsk), len(bd), q[3], q[0], q[1], dq, ' '.join('%d,%d:%.1f' % (a, b, L) for a, b, k, L in bd) or 'none'))
P('Read only. Nothing started. Nothing deleted. It names no value for any file and calls nothing MET.')
P('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;')
P('   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
open('%s/c219py.%s.full.txt' % (D, label), 'w').write('\n'.join(out) + '\n')
for l in out[:lim]: print(l[:200])
print('(%d lines left out of %d; limit %d)' % (max(0, len(out) - lim), len(out), lim))
