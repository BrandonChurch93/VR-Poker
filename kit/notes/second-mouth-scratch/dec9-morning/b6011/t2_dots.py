#!/usr/bin/env python3
"""SCRATCH t2_dots.py <glbio dir> <rough glb> <part glb> <far_keep dir> <far log's farlog.py print>
B6011 (5c), NOT MET line 4 (the far dots, rough): a read by files and kept records. No build, no make, no draw, no bar. Nothing is written.
Its words were pushed first (b6011/l4.words.txt). t2_far.py's own lines down to its class rule are run from /tmp/l17/b5995 as they lie (no point
named): the far eye, the pose and the head's place at ticks 40, 71, 100, 125 from the kept records, the file's points laid through them.
READ: the dots' px and the near class px from the farlog.py print of the file's own far log. At each such px, 64 places (8 x 8): every triangle of the
head's draw that covers a place, whichever way it faces; per triangle: its part (skin, band = the piece with a point on a loop copy by the piece's
place in the file, hollow = the piece's own), how many places, its facing, its depth least to most, and how far it stands from the nearest skin that
faces the eye at those places (mm; less than 0 = before that skin). Then the px's own lines: places where the nearest facing triangle is skin, is
the piece, is none. A dot's px whose every place has skin nearest is a px where the files alone do not show the piece.
PUT RIGHT against the first push (b62063db): that one laid the records' own posed points (695d329a's) and not the file named; this one adds the
file's rest points less the records' file's (the part glb argument), carried into the frame. Added: the edges of the head's draw that one triangle
alone holds, by the points' numbers (a seam or a rim), that run through the px."""
import sys, re, numpy as np
argv = sys.argv[:]; src = open('/tmp/l17/b5995/t2_far.py').read().replace("points = [int(v) for v in sys.argv[5].split(',')]", "points = []")
src = src[:src.index('def farclass(')]; sys.argv = argv[:5] + ['']; ns = {'__name__': 'dots'}
import io, contextlib
buf = io.StringIO()
with contextlib.redirect_stdout(buf): exec(compile(src, 't2_far.py', 'exec'), ns)
print(buf.getvalue().strip()[:900]); P0, T, kind, FAR, part = (ns[k] for k in ('P0', 'T', 'kind', 'FAR', 'part'))
px_of = {}; tick = None
for l in open(argv[5]):
    m = re.match(r'rough tick (\d+): dots (\d+) at (.*)', l)
    if m: px_of.setdefault(int(m.group(1)), []).extend(('dot', int(a.split(',')[0]), int(a.split(',')[1])) for a in m.group(3).split())
    m = re.match(r'rough \w+, tick (\d+):', l)
    if m: tick = int(m.group(1))
    m = re.match(r'\s+triangle (\d+) .*: (\d+) px, x (\d+) to (\d+), y (\d+) to (\d+)', l)
    if m and tick: px_of.setdefault(tick, []).extend(('near class', x, y) for x in range(int(m.group(3)), int(m.group(4)) + 1) for y in range(int(m.group(5)), int(m.group(6)) + 1))
G = 8; names = {2: 'skin', 0: 'the piece', -1: 'skin and piece'}
g0, b0 = ns['glbio'].load(argv[3]); dP = P0 - ns['glbio'].read_draw(g0, b0, 'head')['attrs']['POSITION'].astype(float); print('the file read against the records\' file: points that differ at rest %s' % np.flatnonzero(np.abs(dP).max(1) > 1e-9).tolist())
from collections import Counter
ec = Counter(); eo = {}
for k, t in enumerate(T):
    for i in range(3):
        e = (int(min(t[i], t[(i + 1) % 3])), int(max(t[i], t[(i + 1) % 3]))); ec[e] += 1; eo[e] = k
openE = [(e, eo[e]) for e, n in ec.items() if n == 1]; print('edges of the head\'s draw that one triangle alone holds (by the points\' numbers): %d; of them on skin triangles %d' % (len(openE), sum(1 for e, k in openE if kind[k] == 2)))
def through(S, e, x, y):
    (x0, y0), (x1, y1) = S[e[0], :2], S[e[1], :2]
    for tt in np.linspace(0, 1, 400):
        X, Y = x0 + tt * (x1 - x0), y0 + tt * (y1 - y0)
        if x <= X <= x + 1 and y <= Y <= y + 1: return True
    return False
for tick in sorted(px_of):
    F = FAR[tick]; S = F['px'](F['W'] + dP @ F['M'].T); A, B, C = S[T[:, 0]], S[T[:, 1]], S[T[:, 2]]; lo = np.minimum(np.minimum(A, B), C); hi = np.maximum(np.maximum(A, B), C)
    area = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0])
    for what, x, y in px_of[tick]:
        cand = np.flatnonzero((hi[:, 0] >= x) & (lo[:, 0] <= x + 1) & (hi[:, 1] >= y) & (lo[:, 1] <= y + 1) & (np.abs(area) > 1e-12))
        X, Y = np.meshgrid(x + (np.arange(G) + .5) / G, y + (np.arange(G) + .5) / G); hits = []; zskin = np.full((G, G), 1e9); znear = np.full((G, G), 1e9); knear = np.full((G, G), 9)
        for k in cand:
            a, bb, c = A[k], B[k], C[k]; w0 = ((bb[0] - X) * (c[1] - Y) - (bb[1] - Y) * (c[0] - X)) / area[k]; w1 = ((c[0] - X) * (a[1] - Y) - (c[1] - Y) * (a[0] - X)) / area[k]; w2 = 1 - w0 - w1
            ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
            if not ins.any(): continue
            zz = np.where(ins, 1 / (w0 / a[2] + w1 / bb[2] + w2 / c[2]), 1e9); faces = area[k] * F['sign'] > 0; hits.append((int(k), ins, zz, faces))
            if faces:
                if kind[k] == 2: zskin = np.minimum(zskin, zz)
                better = zz < znear; znear = np.where(better, zz, znear); knear = np.where(better, kind[k], knear)
        print('tick %d, %s px %d,%d: places where the nearest facing triangle is skin %d, the piece %d, skin and piece %d, none %d' % (tick, what, x, y, int((knear == 2).sum()), int((knear == 0).sum()), int((knear == -1).sum()), int((knear == 9).sum())))
        oe = [(e, k) for e, k in openE if min(S[e[0], 0], S[e[1], 0]) <= x + 1 and max(S[e[0], 0], S[e[1], 0]) >= x and min(S[e[0], 1], S[e[1], 1]) <= y + 1 and max(S[e[0], 1], S[e[1], 1]) >= y and through(S, e, x, y)]
        print('     one-triangle edges through this px: %s' % ('; '.join('%d-%d of triangle %d (%s), %.1f px long, depth %.4f to %.4f m' % (e[0], e[1], k, names[int(kind[k])], np.hypot(*(S[e[0], :2] - S[e[1], :2])), min(S[e[0], 2], S[e[1], 2]), max(S[e[0], 2], S[e[1], 2])) for e, k in oe) or 'none'))
        for k, ins, zz, faces in sorted(hits, key=lambda h: h[2][h[1]].min()):
            if kind[k] == 2 and not (knear != 2).any() and len(hits) > 6: continue
            d = (zz[ins] - zskin[ins]) * 1000; d = d[np.abs(d) < 1e5]
            print('     triangle %d (%s; points %s; parts %s): %d places, %s, depth %.4f to %.4f m%s' % (k, names[int(kind[k])], ' '.join(str(int(q)) for q in T[k]), ' '.join(str(int(q)) for q in part[T[k]]), int(ins.sum()), 'faces the eye' if faces else 'turned away', zz[ins].min(), zz[ins].max(), ('; from the nearest facing skin %.2f to %.2f mm' % (d.min(), d.max())) if len(d) else '; no facing skin at its places'))
