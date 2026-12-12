# c218.py <print limit> <label>  -- B6994 (1) (2), by file, no start: reads the two files my page-reading tool kept
# (<label>.rough.json, <label>.film.json) and prints, for each tier and each corner box of the hold: by column, for the
# box's columns and six columns on either side, the px of hollow, of skin, of the rest of the mouth's piece, the dark
# px of the piece (Lum under 40) and of skin, over the box's six rows; the corner point's column; where the opening's
# dark and the hollow end on those rows; where the hollow ends on any row of the patch; where the loop's points stand
# at the hold; and, as sums that change nothing, what the box would count set from the opening's own end.
# It is a read. It names no value for any file and calls nothing MET.
import json, sys, os
lim = int(sys.argv[1]); label = sys.argv[2]; D = '/tmp/l99'
PIECE = {1, 2, 3, 4, 6}; DARK = 40
KEPT = {'film': [(38, 22, 38), (27, 33, 27)], 'rough': [(0, 60, 0), (18, 42, 18)]}  # hollow, skin, dark of the piece
out = []
P = out.append
P('c218.py: the hold by column from the files of label %s. Parts: hollow 1, gums 2, lower teeth 3, tongue 4, upper teeth 6, skin 7. Dark is Lum under %d.' % (label, DARK))
P('Columns run left to right in the picture. Mark: B a column of the box, P the corner point\'s column (in the box), . outside the box.')
for tier in ('film', 'rough'):
    f = '%s/%s.%s.json' % (D, label, tier)
    if not os.path.exists(f):
        P('%s: NO FILE %s' % (tier, f)); continue
    j = json.load(open(f)); h = j['hold']; c2 = h['c218']
    P('== %s, %s; read in %d ms; loop points %d ==' % (tier, j['head'], j['ms'], h['loopPoints']))
    for n, pit in enumerate(h['pits']):
        pa = c2['patches'][n]; X0, X1, Y0, Y1 = pa['X0'], pa['X1'], pa['Y0'], pa['Y1']; w = X1 - X0 + 1
        K = lambda x, y: int(pa['k'][(y - Y0) * w + (x - X0)])
        Lm = lambda x, y: pa['L'][(y - Y0) * w + (x - X0)] / 10.0
        x0, y0, x1, y1 = pit['box']; cx, cy = pa['cx'], pa['cy']; s = 1 if n == 0 else -1
        def count(bx0, by0, bx1, by1):
            ho = sk = dp = ds = op = 0
            for y in range(by0, by1 + 1):
                for x in range(bx0, bx1 + 1):
                    if not (X0 <= x <= X1 and Y0 <= y <= Y1): return None
                    k = K(x, y); L = Lm(x, y)
                    ho += k == 1; sk += k == 7; op += (k in PIECE and k != 1)
                    dp += (k in PIECE and L < DARK); ds += (k == 7 and L < DARK)
            return ho, sk, op, dp, ds
        ho, sk, op, dp, ds = count(x0, y0, x1, y1)
        kept = KEPT[tier][n]
        P('%s, %s: point %d at px %s (column %d, row %d); box x %d to %d, y %d to %d. THE BOX AGAIN from the patch: hollow %d, skin %d, dark of the piece %d; the test\'s own: dark of the piece %d; my paper: %d, %d, %d: %s' % (
            tier, pit['side'], pit['point'], ', '.join(str(v) for v in pit['at']), cx, cy, x0, x1, y0, y1, ho, sk, dp, pit['darkPiece'], kept[0], kept[1], kept[2],
            'THE SAME' if (ho, sk, dp) == kept and dp == pit['darkPiece'] else 'NOT THE SAME'))
        xs = list(range(x0 - 6, x1 + 7))
        rows = {'hollow': [], 'skin': [], 'rest of piece': [], 'dark of piece': [], 'dark of skin': []}
        for x in xs:
            r = count(x, y0, x, y1)
            for name, v in zip(rows, r): rows[name].append(v)
        P('   %-14s' % 'column' + ''.join('%4d' % x for x in xs))
        P('   %-14s' % 'mark' + ''.join('%4s' % ('P' if x == cx else 'B' if x0 <= x <= x1 else '.') for x in xs))
        for name in rows: P('   %-14s' % name + ''.join('%4d' % v for v in rows[name]))
        # where the dark and the hollow end on the box's rows, over the whole patch
        dcol = [x for x in range(X0, X1 + 1) if any(K(x, y) in PIECE and Lm(x, y) < DARK for y in range(y0, y1 + 1))]
        hcol = [x for x in range(X0, X1 + 1) if any(K(x, y) == 1 for y in range(y0, y1 + 1))]
        pcol = [x for x in range(X0, X1 + 1) if any(K(x, y) in PIECE for y in range(y0, y1 + 1))]
        end = lambda cols: (max(cols) if s > 0 else min(cols)) if cols else None
        said = lambda e: 'none' if e is None else 'column %d, %d %s the point%s' % (e, abs(e - cx), 'outward of' if (e - cx) * s > 0 else 'inward of' if (e - cx) * s < 0 else 'columns: at', ' (the patch\'s edge)' if e in (X0, X1) else '')
        P('   on the box\'s rows %d to %d, outward is to the %s: the opening\'s dark (dark px of the piece) ends at %s; the hollow ends at %s; the piece ends at %s' % (
            y0, y1, 'right' if s > 0 else 'left', said(end(dcol)), said(end(hcol)), said(end(pcol))))
        # the hollow's own end on any row of the patch
        hall = [(x, y) for y in range(Y0, Y1 + 1) for x in range(X0, X1 + 1) if K(x, y) == 1]
        pall = [(x, y) for y in range(Y0, Y1 + 1) for x in range(X0, X1 + 1) if K(x, y) in PIECE]
        for nm, pts in (('hollow', hall), ('piece', pall)):
            if not pts: P('   on any row of the patch: no px of the %s' % nm); continue
            ex = (max if s > 0 else min)(p[0] for p in pts); ys = sorted(p[1] for p in pts if p[0] == ex); ey = ys[len(ys) // 2]
            bx0, bx1 = (ex - 6, ex + 3) if n == 0 else (ex - 3, ex + 6)
            r = count(bx0, ey - 1, bx1, ey + 4)
            P('   on any row of the patch (x %d to %d, y %d to %d) the %s ends at column %d, rows %d to %d (%d px there), %s; A SUM THAT CHANGES NOTHING, the box set from px %d, %d: %s' % (
                X0, X1, Y0, Y1, nm, ex, ys[0], ys[-1], len(ys), said(ex), ex, ey,
                'out of the patch' if r is None else 'x %d to %d, y %d to %d: hollow %d, skin %d, rest of the piece %d, dark of the piece %d, dark of skin %d' % (bx0, bx1, ey - 1, ey + 4, r[0], r[1], r[2], r[3], r[4])))
        # the loop at the hold
        lp = c2['loop']; pick = [q for q in lp if q[0] == pit['point']]
        ext = (max if s > 0 else min)(lp, key=lambda q: q[1])
        beyond = [q for q in lp if pick and (q[1] - pick[0][1]) * s > 0.05]
        ex, ey = round(ext[1]), round(ext[2]); bx0, bx1 = (ex - 6, ex + 3) if n == 0 else (ex - 3, ex + 6)
        r = count(bx0, ey - 1, bx1, ey + 4)
        P('   the loop at the hold, %d points: the picked point %d stands at px %s; the loop\'s outermost point on the screen is point %d at px %.1f, %.1f (%.1f px outward of the picked one, %.1f px %s it); %d points of the loop stand outward of the picked one' % (
            len(lp), pit['point'], ('%.1f, %.1f' % (pick[0][1], pick[0][2])) if pick else 'NOT IN THE LOOP', ext[0], ext[1], ext[2],
            (ext[1] - pick[0][1]) * s if pick else 0, abs(ext[2] - pick[0][2]) if pick else 0, ('below' if pick and ext[2] > pick[0][2] else 'above'), len(beyond)))
        P('   A SUM THAT CHANGES NOTHING, the box set from the loop\'s outermost point at the hold: %s' % (
            'out of the patch' if r is None else 'x %d to %d, y %d to %d: hollow %d, skin %d, rest of the piece %d, dark of the piece %d, dark of skin %d' % (bx0, bx1, ey - 1, ey + 4, r[0], r[1], r[2], r[3], r[4])))
P('Read only. Nothing started. Nothing deleted. It names no value for any file and calls nothing MET.')
P('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;')
P('   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
open('%s/c218py.%s.full.txt' % (D, label), 'w').write('\n'.join(out) + '\n')
for l in out[:lim]: print(l[:200])
print('(%d lines left out of %d; limit %d)' % (max(0, len(out) - lim), len(out), lim))
