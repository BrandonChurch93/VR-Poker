#!/usr/bin/env python3
"""SCRATCH t2_dots3.py <glbio dir> <rough glb> <records' file glb> <far_keep dir> <farlog.py print>
B6011 (5c), NOT MET line 4, third tool of the read (words: b6011/l4.words.txt). By files and kept records; nothing is written; no bar.
t2_dots.py's own laying. Per dot px: the nearest edge of ANY triangle of the piece (inner edges too, whichever way its triangles face) and of any
triangle of the skin, in px from the px's middle, with the edge's points, its length in px, the triangles that hold it and which way each faces, and
how far the edge stands behind the nearest facing skin at the px (mm, at the edge's nearest place). Per tick with three dots or more: the piece's
edges that pass within 0.75 px of every dot's middle."""
import sys, io, contextlib, numpy as np
argv = sys.argv[:]; src = open('/tmp/l25/t2_dots.py').read(); src = src[src.index('import sys, re, numpy'):src.index('G = 8; names')]
sys.argv = argv[:6]; ns = {'__name__': 'dots3'}; buf = io.StringIO()
with contextlib.redirect_stdout(buf): exec(compile(src, 't2_dots.py', 'exec'), ns)
P0, T, kind, FAR, part, px_of = (ns[k] for k in ('P0', 'T', 'kind', 'FAR', 'part', 'px_of')); glbio = ns['ns']['glbio']
g0, b0 = glbio.load(argv[3]); dP = P0 - glbio.read_draw(g0, b0, 'head')['attrs']['POSITION'].astype(float)
def edges(sel):
    E = {}
    for k in np.flatnonzero(sel):
        t = T[k]
        for i in range(3): E.setdefault((int(min(t[i], t[(i + 1) % 3])), int(max(t[i], t[(i + 1) % 3]))), []).append(int(k))
    return E
EP = edges(kind == 0); ES = edges(kind == 2); EPa = np.array(list(EP)); ESa = np.array(list(ES))
def dist(S, E, c):
    A = S[E[:, 0], :2]; B = S[E[:, 1], :2]; d = B - A; t = np.clip(((c - A) * d).sum(1) / np.maximum((d * d).sum(1), 1e-18), 0, 1); return np.linalg.norm(A + t[:, None] * d - c, axis=1), t
for tick in sorted(px_of):
    F = FAR[tick]; S = F['px'](F['W'] + dP @ F['M'].T); A, B, C = S[T[:, 0]], S[T[:, 1]], S[T[:, 2]]
    area = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0]); face = lambda k: 'faces' if area[k] * F['sign'] > 0 else 'away'
    dots = [(x, y) for w, x, y in px_of[tick] if w == 'dot']; allq = []
    for x, y in dots:
        c = np.array([x + .5, y + .5]); q, t = dist(S, EPa, c); allq.append(q); i = int(q.argmin()); e = tuple(EPa[i]); ze = S[e[0], 2] + t[i] * (S[e[1], 2] - S[e[0], 2])
        o = ns['ns']['nearest'](S, T, kind, (x, y, x, y), F['sign']); zs = o[2][0][0, 0] if 2 in o else 1e9
        qs, ts = dist(S, ESa, c); j = int(qs.argmin()); es = tuple(ESa[j])
        print('tick %d, dot px %d,%d: nearest edge of the piece %.2f px off: %d-%d, %.1f px long, of triangles %s, %.2f mm behind the facing skin at the px\'s middle; nearest edge of the skin %.2f px off: %d-%d, %.1f px long' % (tick, x, y, q[i], e[0], e[1], np.linalg.norm(S[e[0], :2] - S[e[1], :2]), ' '.join('%d (%s)' % (k, face(k)) for k in EP[e]), (ze - zs) * 1000, qs[j], es[0], es[1], np.linalg.norm(S[es[0], :2] - S[es[1], :2])))
    if len(dots) > 2:
        m = np.max(allq, 0); ok = np.flatnonzero(m < 0.75)
        print('tick %d: edges of the piece within 0.75 px of all %d dots: %s' % (tick, len(dots), '; '.join('%d-%d (%.1f px long, at most %.2f px off, triangles %s)' % (EPa[i][0], EPa[i][1], np.linalg.norm(S[EPa[i][0], :2] - S[EPa[i][1], :2]), m[i], ' '.join('%d (%s)' % (k, face(k)) for k in EP[tuple(EPa[i])])) for i in ok) or 'none'))
