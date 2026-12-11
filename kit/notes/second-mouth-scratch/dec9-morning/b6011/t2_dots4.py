#!/usr/bin/env python3
"""SCRATCH t2_dots4.py <glbio dir> <rough glb> <records' file glb> <far_keep dir> <farlog.py print>
B6011 (5c), NOT MET line 4, fourth tool of the read (words: b6011/l4.words.txt). By files and kept records; nothing is written; no bar.
t2_dots.py's own laying, and with it the two teeth nodes as the kept records pose them (the records are of 695d329a's draw; the teeth's files are
the same in wr2 by its bar "film byte for byte" and its unit rows; said as an assumption for the rough teeth).
Per tick: the edges of the teeth nodes' triangles that pass within 0.75 px of every dot (three dots or more), or per dot the nearest teeth edge.
Per dot: for the nearest edge of the piece (t2_dots3.py) and of the teeth, the triangles that hold it: each one's depth slope on the picture
(mm of depth a px, the steepest way) and how far behind the facing skin the edge stands at the px. A slope that carries the triangle's plane
before the skin within 1 px of the edge is named: the plane, carried 1 px past its edge the steepest way, stands so many mm from the skin."""
import sys, io, contextlib, json, base64, numpy as np
argv = sys.argv[:]; src = open('/tmp/l25/t2_dots.py').read(); src = src[src.index('import sys, re, numpy'):src.index('G = 8; names')]
sys.argv = argv[:6]; ns = {'__name__': 'dots4'}; buf = io.StringIO()
with contextlib.redirect_stdout(buf): exec(compile(src, 't2_dots.py', 'exec'), ns)
P0, T, kind, FAR, part, px_of = (ns[k] for k in ('P0', 'T', 'kind', 'FAR', 'part', 'px_of')); glbio = ns['ns']['glbio']; nearest = ns['ns']['nearest']
g0, b0 = glbio.load(argv[3]); dP = P0 - glbio.read_draw(g0, b0, 'head')['attrs']['POSITION'].astype(float)
def edges(I):
    E = {}
    for k, t in enumerate(I):
        for i in range(3): E.setdefault((int(min(t[i], t[(i + 1) % 3])), int(max(t[i], t[(i + 1) % 3]))), []).append(k)
    return E
def dist(S, E, c):
    A = S[E[:, 0], :2]; B = S[E[:, 1], :2]; d = B - A; t = np.clip(((c - A) * d).sum(1) / np.maximum((d * d).sum(1), 1e-18), 0, 1); return np.linalg.norm(A + t[:, None] * d - c, axis=1), t
def slope(S, t):
    a, b, c = S[t[0]], S[t[1]], S[t[2]]; M = np.array([[b[0] - a[0], b[1] - a[1]], [c[0] - a[0], c[1] - a[1]]])
    try: gz = np.linalg.solve(M, [b[2] - a[2], c[2] - a[2]])
    except np.linalg.LinAlgError: return 9e9
    return float(np.linalg.norm(gz) * 1000)
EP = edges(T[kind == 0]); kp = np.flatnonzero(kind == 0); EPa = np.array(list(EP))
for tick in sorted(px_of):
    F = FAR[tick]; S = F['px'](F['W'] + dP @ F['M'].T); dots = [(x, y) for w, x, y in px_of[tick] if w == 'dot']
    J = json.load(open('%s/rough.pose.on.%d.json' % (argv[4], tick))); dec = lambda s, ty: np.frombuffer(base64.b64decode(s), ty)
    teeth = [(q['name'], F['px'](dec(q['world'], np.float32).reshape(-1, 3).astype(float)), dec(q['index'], np.uint32).reshape(-1, 3).astype(int)) for q in J['meshes'] if q['name'] in ('teeth_upper', 'teeth_lower')]
    for nm, St, It in teeth:
        ET = edges(It); ETa = np.array(list(ET)); Q = [dist(St, ETa, np.array([x + .5, y + .5])) for x, y in dots]; m = np.max([q for q, _ in Q], 0)
        if len(dots) > 2:
            ok = np.flatnonzero(m < 0.75); print('tick %d, %s (%d triangles): edges within 0.75 px of all %d dots: %s' % (tick, nm, len(It), len(dots), '; '.join('%d-%d (%.1f px long, at most %.2f px off; its triangles\' depth slopes %s mm a px)' % (ETa[i][0], ETa[i][1], np.linalg.norm(St[ETa[i][0], :2] - St[ETa[i][1], :2]), m[i], ' and '.join('%.1f' % slope(St, It[k]) for k in ET[tuple(ETa[i])])) for i in ok) or 'none'))
        for (x, y), (q, t) in zip(dots, Q):
            i = int(q.argmin()); e = tuple(ETa[i]); ze = St[e[0], 2] + t[i] * (St[e[1], 2] - St[e[0], 2]); o = nearest(S, T, kind, (x, y, x, y), F['sign']); zs = o[2][0][0, 0]
            sl = [slope(St, It[k]) for k in ET[e]]
            print('   tick %d, dot px %d,%d, %s: nearest edge %.2f px off (%d-%d, %.1f px long), %.2f mm behind the facing skin; its triangles\' depth slopes %s mm a px; carried 1 px past the edge the steepest plane stands %.2f mm from the skin' % (tick, x, y, nm, q[i], e[0], e[1], np.linalg.norm(St[e[0], :2] - St[e[1], :2]), (ze - zs) * 1000, ' and '.join('%.1f' % s for s in sl), (ze - zs) * 1000 - max(sl)))
    for x, y in dots:
        q, t = dist(S, EPa, np.array([x + .5, y + .5])); i = int(q.argmin()); e = tuple(EPa[i]); ze = S[e[0], 2] + t[i] * (S[e[1], 2] - S[e[0], 2]); o = nearest(S, T, kind, (x, y, x, y), F['sign']); zs = o[2][0][0, 0]
        sl = [slope(S, T[kp[k]]) for k in EP[e]]
        print('   tick %d, dot px %d,%d, the piece: nearest edge %.2f px off (%d-%d, parts %d %d), %.2f mm behind the facing skin; its triangles\' depth slopes %s mm a px; carried 1 px past the edge the steepest plane stands %.2f mm from the skin' % (tick, x, y, q[i], e[0], e[1], part[e[0]], part[e[1]], (ze - zs) * 1000, ' and '.join('%.1f' % s for s in sl), (ze - zs) * 1000 - max(sl)))
