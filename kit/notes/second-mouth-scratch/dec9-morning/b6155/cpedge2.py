#!/usr/bin/env python3
"""SCRATCH cpedge2.py: see cpedge2.words.txt. cpedge.py with one change: the tenths take the end columns in. The upper and lower edge of the upper row, column by column: on the /tmp copy of F3 by the test's own row
rule, and on bcbbbe7c's film by my reader (seen under the skin). Reads one picture, one film file, one record; writes nothing."""
import sys, io, contextlib, numpy as np
from PIL import Image
im = np.asarray(Image.open('/tmp/don/f3copy.png').convert('RGB'), float)[440:658, 1640:1960]
lum = 0.2126 * im[..., 0] + 0.7152 * im[..., 1] + 0.0722 * im[..., 2]
def row_of(cut):
    ok = (lum > cut) & (im[..., 1] > 0.7 * im[..., 0]); sx, sy = 155, 66
    if not ok[sy, sx]: return None
    seen = np.zeros_like(ok); seen[sy, sx] = True; st = [(sy, sx)]
    while st:
        y, x = st.pop()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            yy, xx = y + dy, x + dx
            if 0 <= yy < ok.shape[0] and 0 <= xx < ok.shape[1] and ok[yy, xx] and not seen[yy, xx]: seen[yy, xx] = True; st.append((yy, xx))
    return seen
def tenths(cols):
    n = len(cols); t = round(n / 10); a = (n - t) // 2; return t, cols[:t], cols[a: a + t], cols[-t:]   # cpedge2: the test's words, the end columns in
def edges(row, label, unit):
    c = np.flatnonzero(row.any(0)); cols = np.arange(c[0], c[-1] + 1); h = row.sum(0); top = np.array([np.flatnonzero(row[:, x])[0] if h[x] else -1 for x in range(row.shape[1])]); bot = np.array([np.flatnonzero(row[:, x])[-1] if h[x] else -1 for x in range(row.shape[1])])
    t, L, M, R = tenths(cols); mh = lambda cc: h[cc].mean(); mt = lambda cc: top[cc][h[cc] > 0].mean(); mb = lambda cc: bot[cc][h[cc] > 0].mean()
    print('%s: the row on x %d to %d, %d columns, a tenth %d; heights %.1f, %.1f and %.1f px (left, middle, right): %.3f and %.3f; the end columns %d and %d px.' % (label, cols[0], cols[-1], len(cols), t, mh(L), mh(M), mh(R), mh(L) / mh(M), mh(R) / mh(M), h[cols[0]], h[cols[-1]]))
    print('   the upper edge, mean %s y: left tenth %.1f, middle tenth %.1f, right tenth %.1f. The lower edge: %.1f, %.1f, %.1f.' % (unit, mt(L), mt(M), mt(R), mb(L), mb(M), mb(R)))
    for nm, cc in (('left', L), ('right', R)):
        dn = mt(cc) - mt(M); up = mb(M) - mb(cc); gaps = (mb(cc) - mt(cc) + 1) - mh(cc)
        print('   the %s end: its upper edge stands %.1f px under the middle\'s; its lower edge %.1f px over the middle\'s; together %.1f of the %.1f px the end is shorter by (px inside the run that are not row: %.1f a column).' % (nm, dn, up, dn + up, mh(M) - mh(cc), gaps))
    print('   column by column, the outermost 24 at the left (x: upper to lower edge): %s' % ' '.join('%d:%d-%d' % (x, top[x], bot[x]) for x in cols[:24]))
    print('   the outermost 24 at the right: %s' % ' '.join('%d:%d-%d' % (x, top[x], bot[x]) for x in cols[-24:]))
    print('   the middle tenth: %s' % ' '.join('%d:%d-%d' % (x, top[x], bot[x]) for x in M))
    return cols, h
print('THE COPY (/tmp/don/f3copy.png, its cut 1640, 440 to 1960, 658; box px). The rule: Lum over 100, green over 0.7 of red, hanging together by their sides with the seed (155, 66).')
row = row_of(100); cols, h = edges(row, 'THE COPY at Lum 100', 'box')
t, L, M, R = tenths(cols); okc = (cols[0], cols[-1], len(cols), t) == (96, 213, 118, 12) and abs(h[L].mean() - 7.4) <= 0.05 and abs(h[R].mean() - 11.7) <= 0.05 and abs(h[M].mean() - 16.8) <= 0.05 and (h[cols[0]], h[cols[-1]]) == (2, 8)
print('THE CHECK against the test\'s words (x 96 to 213, 118 columns, a tenth 12, 7.4 and 11.7 over 16.8 px, end columns 2 and 8): %s' % ('PASSES' if okc else 'FAILS: what stands above is this tool\'s own and is laid on no row'))
for cut, said in ((90, '0.458 and 0.711'), (110, '0.388 and 0.745'), (120, '0.317 and 0.525')):
    r2 = row_of(cut)
    if r2 is None: print('   at Lum %d: the seed is not row' % cut); continue
    c2 = np.flatnonzero(r2.any(0)); cc = np.arange(c2[0], c2[-1] + 1); h2 = r2.sum(0); t2, L2, M2, R2 = tenths(cc); print('   at Lum %d: %.3f and %.3f (the test\'s words: %s)' % (cut, h2[L2].mean() / h2[M2].mean(), h2[R2].mean() / h2[M2].mean(), said))
src = open('/tmp/l26/t2_row13k.py').read().split('\n'); cut = next(i for i, l in enumerate(src) if l.startswith('h, xa, xb, npx, hid = read(K0, K0)'))
G = {}; sys.argv = ['t2_row13k.py', '/tmp/t2d/gl', '/tmp/s113/base.film.glb', 'x', '/tmp/l16/str/base_film_laugh_seat26.3.png.record.json', 'x', 'x', 'film']
with contextlib.redirect_stdout(io.StringIO()): exec(compile('\n'.join(src[:cut]), 't2_row13k.py', 'exec'), G)
PU, TU, px, world, nearest, sgn, box, z0 = (G[k] for k in ('PU', 'TU', 'px', 'world', 'nearest', 'sgn', 'box', 'z0'))
S = px(world(PU)); z1, t1 = nearest(S, TU, np.zeros(len(TU), int), box, sgn)[0]; vis = (t1 >= 0) & (z1 < z0)
big = np.zeros((box[3] + 2, box[2] + 2), bool); big[box[1]: box[1] + vis.shape[0], box[0]: box[0] + vis.shape[1]] = vis
print('bcbbbe7c\'s FILM by my reader (the page\'s eye; the upper teeth as SEEN under the skin, not as lit; page px; my reader\'s check fails by 63 px of 2379).')
edges(big, 'bcbbbe7c as seen', 'page')
print('The page\'s own row as lit on bcbbbe7c (its log, line 59): 13.8, 20.5 and 13.7 px: 0.673 and 0.668; the end columns 11 and 9 px.')
