#!/usr/bin/env python3
# c128.py <base film glb> <page_c124.film.log> <page_c115.film.log> <page_c114.film.log> <page_c112.film.log> <print limit>
# B6607 (3)(b): by file and by sum, no draw. For rows 5, 9, 12 left and 13: the read that parts my piece from the head's file.
# It runs c123.py's own first part to the letter out of /tmp/l99/c123.py (the file's read, the lay through the page's own camera
# as c124's log prints it, the front triangle at a px, the outline of c115's first still).
# For each column of box x 118..277 and each y of the outline's span (12 px more above, 8 below) it asks at the px's middle:
#   ALONE: does teeth_upper stand there with nothing before it taken into account (my piece's own silhouette);
#   FRONT: which draw stands in front among head, teeth_upper, teeth_lower (the lay's drawn part).
# A column's heights: alone (my piece's silhouette), lay (px where teeth_upper is the front), outline (the page's own px, c115).
# Cover = alone - lay, split by what covers (head, teeth_lower) and whether over or under the lay's run.
# Bands by the page's own prints: end bands 22 columns, the middle third, the outermost 11 columns, tenths of 13 columns on x 133..262.
# THE TOOL'S OWN CHECK: the outline's band heights must give the page's own 15.5, 16.5, 20.5 and 14.6, 16.5 px (mean or median said).
# Writes no file. Print limit as an argument; the count of lines left out is printed.
import sys, re
import numpy as np
SRC = open('/tmp/l99/c123.py').read().split('\n')
a = [k for k, s in enumerate(SRC) if s.startswith('import sys')][0]; b = [k for k, s in enumerate(SRC) if s.startswith('# his +x')][0]
exec('\n'.join(SRC[a:b]))
lines.clear()
xs = sorted(ol); n = len(xs)
ya = min(min(ol[x]) for x in xs) - 12; yb = max(max(ol[x]) for x in xs) + 8
SC = list(range(118, 278))
col = {}
for x in SC:
    al = []; fr = []
    for y in range(ya, yb + 1):
        X, Y = x + 642 + 0.5, y + 0.5
        fa = front(X, Y, ('teeth_upper',))
        if fa is None: continue
        f = front(X, Y); al.append(y); fr.append(f[1])
    lay = [y for y, w in zip(al, fr) if w == 'teeth_upper']
    top = min(lay) if lay else None; bot = max(lay) if lay else None
    hd_over = sum(1 for y, w in zip(al, fr) if w == 'head' and (top is None or y < top)); hd_under = sum(1 for y, w in zip(al, fr) if w == 'head' and bot is not None and y > bot)
    hd_in = sum(1 for y, w in zip(al, fr) if w == 'head') - hd_over - hd_under
    col[x] = dict(top=top if top is not None else float('nan'), bot=bot if bot is not None else float('nan'), atop=min(al) if al else float('nan'), abot=max(al) if al else float('nan'), alone=len(al), lay=len(lay), outline=len(ol.get(x, {})), over=hd_over, under=hd_under, mid=hd_in, low=sum(1 for w in fr if w == 'teeth_lower'))
out('THE SCAN: box x %d to %d, y %d to %d (screen); the outline (c115, first still) stands on box x %d to %d, %d columns' % (SC[0], SC[-1], ya, yb, xs[0], xs[-1], n))
m = lambda S, k: float(np.mean([col[x][k] for x in S])); md = lambda S, k: float(np.median([col[x][k] for x in S]))
third = xs[n // 3: n - n // 3]; L22, R22 = xs[:22], xs[-22:]; L11, R11 = xs[:11], xs[-11:]
row = [x for x in xs if 133 <= x <= 262]; L13, R13 = row[:13], row[-13:]; c0 = (len(row) - 13) // 2; M13 = row[c0:c0 + 13]
out('THE TOOL\'S OWN CHECK, the outline\'s heights by band against the page\'s own print (ends 15.5 and 16.5, middle 20.5; outermost 11: 14.6 and 16.5): mean %.1f and %.1f, middle third (%d columns) %.1f; median %.1f and %.1f, middle %.1f; outermost 11 mean %.1f and %.1f, median %.1f and %.1f' % (
    m(L22, 'outline'), m(R22, 'outline'), len(third), m(third, 'outline'), md(L22, 'outline'), md(R22, 'outline'), md(third, 'outline'), m(L11, 'outline'), m(R11, 'outline'), md(L11, 'outline'), md(R11, 'outline')))
near = sum(1 for x in xs if abs(col[x]['lay'] - col[x]['outline']) <= 1)
out('THE LAY AGAINST THE PAGE: the lay\'s drawn height stands within 1 px of the outline\'s in %d of %d columns (H2 forecast: 120 or more); mean of lay less outline %.2f px, the largest gap %d px' % (near, n, float(np.mean([col[x]['lay'] - col[x]['outline'] for x in xs])), max(abs(col[x]['lay'] - col[x]['outline']) for x in xs)))
def band(nm, S):
    out('%s (box x %d to %d, %d columns): my piece alone %.1f px; drawn by the lay %.1f; the page\'s outline %.1f; covered by the head over the row %.1f, under it %.1f, inside it %.1f; by the lower teeth %.1f' % (
        nm, S[0], S[-1], len(S), m(S, 'alone'), m(S, 'lay'), m(S, 'outline'), m(S, 'over'), m(S, 'under'), m(S, 'mid'), m(S, 'low')))
for nm, S in (('ROWS 5: left end band', L22), ('ROW 5: right end band', R22), ('ROWS 5, 9: the middle third', third), ('ROW 9: the outermost 11, left', L11), ('ROW 9: the outermost 11, right', R11), ('ROW 12: the left tenth', L13), ('ROW 12: the right tenth', R13), ('ROW 12: the middle tenth', M13)): band(nm, S)
r = lambda p, q: p / max(q, 1e-9)
for nm, A, B, C, copy in (('ROW 5, end bands over the middle third', L22, R22, third, '0.61 and 0.76 (bars, no taller)'), ('ROW 9, the outermost 11 over the middle third', L11, R11, third, '0.39 and 0.64, within 0.06'), ('ROW 12, the end tenths over the middle tenth', L13, R13, M13, '0.443 and 0.697, within 0.06')):
    out('%s, BY SUM: my piece alone %.3f and %.3f; drawn by the lay %.3f and %.3f; the page\'s outline %.3f and %.3f; the copy %s. The head\'s cover over the row: left %.1f, right %.1f, middle %.1f px' % (
        nm, r(m(A, 'alone'), m(C, 'alone')), r(m(B, 'alone'), m(C, 'alone')), r(m(A, 'lay'), m(C, 'lay')), r(m(B, 'lay'), m(C, 'lay')), r(m(A, 'outline'), m(C, 'outline')), r(m(B, 'outline'), m(C, 'outline')), copy, m(A, 'over'), m(B, 'over'), m(C, 'over')))
al = [x for x in SC if col[x]['alone'] > 0]; ly = [x for x in SC if col[x]['lay'] > 0]
out('ROW 13, the row\'s width BY SUM: my piece alone stands on box x %s to %s (%d columns); drawn by the lay on %s to %s (%d); the page\'s outline on %d to %d (%d); the page\'s row as lit 133 to 262 (130 px) of a mouth of 157 px. Columns of my piece alone that the head covers whole: left of the lay\'s first %d, right of its last %d (H4 forecast: 3 or more at each end)' % (
    al[0] if al else None, al[-1] if al else None, len(al), ly[0] if ly else None, ly[-1] if ly else None, len(ly), xs[0], xs[-1], n,
    sum(1 for x in al if ly and x < ly[0]), sum(1 for x in al if ly and x > ly[-1])))
out('ROW 13, the last columns, box x: alone/lay/outline px: left %s; right %s' % (' '.join('%d:%d/%d/%d' % (x, col[x]['alone'], col[x]['lay'], col[x]['outline']) for x in range(124, 138)), ' '.join('%d:%d/%d/%d' % (x, col[x]['alone'], col[x]['lay'], col[x]['outline']) for x in range(258, 272))))
out('H3 forecast: the head covers my piece over the row by a mean of 1 px or more in each of the three bands of row 5: left %.1f, right %.1f, middle %.1f: %s' % (m(L22, 'over'), m(R22, 'over'), m(third, 'over'), 'HELD' if min(m(L22, 'over'), m(R22, 'over'), m(third, 'over')) >= 1 else 'MISSED'))
# added after the first run (words 2 pushed first): where the two edges of the drawn row stand, by band, in screen y (down is more)
def edges(nm, S, C):
    t, bt, tc, bc = m(S, 'top'), m(S, 'bot'), m(C, 'top'), m(C, 'bot')
    out('%s: the lip\'s edge (the lay\'s first px of my piece) at y %.1f, my piece\'s lower edge at y %.1f; the middle: %.1f and %.1f. The band is %.1f px shorter than the middle by the lay: %.1f px by the lip\'s edge standing lower, %.1f px by my lower edge standing higher. My piece alone: its own top at y %.1f (middle %.1f)' % (
        nm, t, bt, tc, bc, (bc - tc) - (bt - t), t - tc, bc - bt, m(S, 'atop'), m(C, 'atop')))
for nm, S, C in (('EDGES, row 5 left end band', L22, third), ('EDGES, row 5 right end band', R22, third), ('EDGES, row 9 outermost 11 left', L11, third), ('EDGES, row 9 outermost 11 right', R11, third), ('EDGES, row 12 left tenth', L13, M13), ('EDGES, row 12 right tenth', R13, M13)): edges(nm, S, C)
out('H5 forecast: at each end band of row 5 my lower edge carries more than half of the band\'s shortfall against the middle')
done()
