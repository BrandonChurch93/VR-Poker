#!/usr/bin/env python3
# c158.py <film glb> <page_c124.film.log> <page_c115.film.log> <page_c114.film.log> <page_c112.film.log> <print limit>
# B6781 G: by file, from the kept logs and the film. No draw, no make, no trace. Writes nothing. It meets nothing.
# It runs c125.py to the letter up to its part (3), as c156.py does. CONTROL FIRST: c125's own check G1 must say HELD, else stop.
# Then, for each skin px of row 1 at the +x end (box x 256 and over; the 7 the page's own ray names skin):
#  (1) does a row of its front triangle stand at a place shared with a row of another part (one rest place to 1 micrometre);
#  (2) every triangle of the head's draw under the px's middle in the lay, nearest first: the parts of its three rows and how far
#      its place under the px stands behind the front one, mm in the world;
#  (3) from the front triangle's rest place under the px: the nearest row of each part (mm), and the nearest loop row
#      (the last 81 rows of the head's draw), its row and its distance, mm.
# Last: for the px of (1) that hold a shared row, and for all the px: at how many the front triangle holds a row of part 5;
# at how many a triangle with a row of part 5 lies under the px, and the least it stands behind the front; the loop's distance.
# The trial's rest places and part numbers are the base's (c153.out, Mail 513), so the read on the base film stands for both films.
import sys, re
import numpy as np
SRC5 = open('/tmp/l99/c125.py').read().split('\n')
b5 = [k for k, s in enumerate(SRC5) if s.startswith('# (3) the high end light by light')][0]
a5 = [k for k, s in enumerate(SRC5) if s.startswith('import sys')][0]
exec('\n'.join(SRC5[a5:b5]))
g1 = [s for s in lines if s.startswith('G1')]
lines.clear()
okc = bool(g1) and 'HELD' in g1[0] and 'NOT HELD' not in g1[0]
out('CONTROL, c125\'s own check G1: %s' % ('HELD' if okc else 'FAILED; stopped here'))
if not okc: done()
n = len(P0); part = np.round(hd['part']).astype(int); W = hd['W']
if n != 12499: out('THE HEAD\'S DRAW HAS %d ROWS, not 12,499; stopped' % n); done()
gp = {}
for i in range(n): gp.setdefault(int(grp[i]), set()).add(int(part[i]))
shared = np.array([len(gp[int(grp[i])]) > 1 for i in range(n)])
LOOP = np.arange(n - 81, n)
out('THE HEAD\'S DRAW: %d rows; rows at a place shared with another part: %d (skin rows among them %d; loop rows among them %d); parts of the last 81 rows: %s' % (
    n, int(shared.sum()), int((shared & (part == 0)).sum()), int(shared[LOOP].sum()), sorted(set(part[LOOP].tolist()))))
res = []
for x, y, r in rows:
    if x < 256: continue
    sx, sy = x + 642 + 0.5, y + 0.5
    w0, w1, w2, den = bary('head', sx, sy); ins = np.where((w0 >= 0) & (w1 >= 0) & (w2 >= 0))[0]; hits = []
    for t in ins:
        i = tri[t]; z = w0[t] * hd['z'][i[0]] + w1[t] * hd['z'][i[1]] + w2[t] * hd['z'][i[2]]
        hits.append((float(z), int(t), w0[t] * W[i[0]] + w1[t] * W[i[1]] + w2[t] * W[i[2]], sorted(set(part[i].tolist())), w0[t] * P0[i[0]] + w1[t] * P0[i[1]] + w2[t] * P0[i[2]]))
    hits.sort(key=lambda h: h[0]); fr = hits[0]; i0 = tri[fr[1]]; rest = fr[4]
    d = np.linalg.norm(P0 - rest, axis=1) * 1000
    near = ', '.join('part %d %.2f' % (p, float(d[part == p].min())) for p in sorted(set(part.tolist())))
    lr = int(LOOP[np.argmin(d[LOOP])]); p5 = [1000 * float(np.linalg.norm(h[2] - fr[2])) for h in hits[1:] if 5 in h[3]]
    res.append(dict(sh=bool(shared[i0].any()), f5=5 in fr[3], p5=min(p5) if p5 else None, loop=float(d[lr])))
    out('px %d,%d: front triangle rows %s, parts %s; a row at a shared place: %s (rows %s). Under the px, nearest first: %s. From its rest place (%.1f %.1f %.1f mm) the nearest row: %s mm; the nearest loop row %d at %.2f mm' % (
        x, y, [int(v) for v in i0], fr[3], 'YES' if shared[i0].any() else 'NO', [int(v) for v in i0 if shared[v]],
        '; '.join('parts %s +%.2f mm' % (h[3], 1000 * float(np.linalg.norm(h[2] - fr[2]))) for h in hits[:6]) + (' (and %d more)' % (len(hits) - 6) if len(hits) > 6 else ''),
        rest[0] * 1000, rest[1] * 1000, rest[2] * 1000, near, lr, float(d[lr])))
for nm_, sel in (('THE PX WITH A ROW AT A SHARED PLACE', [q for q in res if q['sh']]), ('ALL THE PX', res)):
    b = [q['p5'] for q in sel if q['p5'] is not None]
    out('%s (%d): the front triangle holds a row of part 5 at %d; a triangle with a row of part 5 lies under the px, behind the front, at %d (the least %s mm behind); the nearest loop row stands %s mm off' % (
        nm_, len(sel), sum(1 for q in sel if q['f5']), len(b), ('%.2f' % min(b)) if b else 'none', ('%.2f to %.2f' % (min(q['loop'] for q in sel), max(q['loop'] for q in sel))) if sel else 'none'))
out('WHAT THIS CANNOT SAY: what the page drew at a px (the lay is my sum of the page\'s printed matrices, at the px\'s middle); whether the page\'s depth sorts two sheets under 0.1 mm apart as my lay does.')
out('This read meets nothing: by file, not a draw. It moves no line of the NOT MET list.')
done()
