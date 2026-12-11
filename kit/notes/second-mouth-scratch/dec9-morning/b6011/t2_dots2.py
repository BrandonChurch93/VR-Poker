#!/usr/bin/env python3
"""SCRATCH t2_dots2.py <glbio dir> <rough glb> <records' file glb> <far_keep dir> <farlog.py print> <far log>
B6011 (5c), NOT MET line 4, second tool of the read (words: b6011/l4.words.txt). By files and kept records; nothing is written; no bar.
Runs t2_dots.py's own laying (the file named, at each tick's kept eye and pose). Per dot px:
 (1) the skin triangles that are nearest and face the eye there, at 64 places, each with its points and its size in px (longest side, least height);
 (2) how far the px's middle lies from the nearest edge that one triangle alone holds (by the points' numbers): of the skin's, of the piece's, in px;
 (3) how far it lies from the lips' line as the row words it (the skin's open edges, points that share a rest place taken as one, on loops that hold
     an edge whose ends are at rest also places of the piece's points), in px;
 (4) the two colours the far log gives for the px, and the colour X that one sample of four would need to be for the first to come of the second.
Then, per tick: the straight line through the dots (least squares) and how far each dot lies from it, and the samples-off count from the log."""
import sys, re, io, contextlib, numpy as np
argv = sys.argv[:]; src = open('/tmp/l25/t2_dots.py').read(); src = src[src.index('import sys, re, numpy'):src.index('G = 8; names')]
sys.argv = argv[:6]; ns = {'__name__': 'dots2'}; buf = io.StringIO()
with contextlib.redirect_stdout(buf): exec(compile(src, 't2_dots.py', 'exec'), ns)
P0, T, kind, FAR, part, px_of = (ns[k] for k in ('P0', 'T', 'kind', 'FAR', 'part', 'px_of')); glbio = ns['ns']['glbio']
g0, b0 = glbio.load(argv[3]); dP = P0 - glbio.read_draw(g0, b0, 'head')['attrs']['POSITION'].astype(float)
from collections import Counter
def openedges(tris, key):
    ec = Counter()
    for t in tris:
        for i in range(3): ec[tuple(sorted((key[t[i]], key[t[(i + 1) % 3]])))] += 1
    return [e for e, n in ec.items() if n == 1]
ident = np.arange(len(P0)); skinT = T[kind == 2]; pieceT = T[kind == 0]
oS = openedges(skinT, ident); oP = openedges(pieceT, ident)
place = {}; key = np.array([place.setdefault(tuple(np.round(p, 7)), i) for i, p in enumerate(P0 - dP)])
oW = openedges(skinT, key); pieceplaces = set(key[np.flatnonzero(part != 0)].tolist())
adj = {}
for a, b in oW: adj.setdefault(a, []).append(b); adj.setdefault(b, []).append(a)
seen = {}; loops = []
for s in adj:
    if s in seen: continue
    st = [s]; seen[s] = len(loops); comp = [s]
    while st:
        u = st.pop()
        for v in adj[u]:
            if v not in seen: seen[v] = len(loops); st.append(v); comp.append(v)
    loops.append(comp)
lipl = {seen[a] for a, b in oW if a in pieceplaces and b in pieceplaces}; lip = [(a, b) for a, b in oW if seen[a] in lipl]
print('edges one triangle alone holds, by number: skin %d, the piece %d; the skin\'s open edges with shared places as one: %d in %d loops; the lips\' line: %d edges in %d loops' % (len(oS), len(oP), len(oW), len(loops), len(lip), len(lipl)))
def dist(S, edges, c):
    if not edges: return 9e9, None
    E = np.array(edges); A = S[E[:, 0], :2]; B = S[E[:, 1], :2]; d = B - A; t = np.clip(((c - A) * d).sum(1) / np.maximum((d * d).sum(1), 1e-18), 0, 1); q = np.linalg.norm(A + t[:, None] * d - c, axis=1); i = int(q.argmin()); return float(q[i]), edges[i]
cols = {}
for l in open(argv[6]):
    m = re.match(r'\[fardots\] rough, .*?tick (\d+), line', l)
    if m:
        for x, y, a, b in re.findall(r'(\d+),(\d+) \((\d+,\d+,\d+) against (\d+,\d+,\d+);', l): cols[(int(m.group(1)), int(x), int(y))] = (np.array(a.split(','), float), np.array(b.split(','), float))
    m = re.match(r'\[fardots\] rough, tick (\d+), beside it with no bar, the samples off.*?dots (\d+)', l)
    if m: print('the far log, tick %s, the samples off: dots %s' % (m.group(1), m.group(2)))
G = 8
for tick in sorted(px_of):
    F = FAR[tick]; S = F['px'](F['W'] + dP @ F['M'].T); A, B, C = S[T[:, 0]], S[T[:, 1]], S[T[:, 2]]; lo = np.minimum(np.minimum(A, B), C); hi = np.maximum(np.maximum(A, B), C)
    area = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0]); dots = [(x, y) for w, x, y in px_of[tick] if w == 'dot']
    for x, y in dots:
        cand = np.flatnonzero((hi[:, 0] >= x) & (lo[:, 0] <= x + 1) & (hi[:, 1] >= y) & (lo[:, 1] <= y + 1) & (area * F['sign'] > 1e-12) & (kind == 2))
        X, Y = np.meshgrid(x + (np.arange(G) + .5) / G, y + (np.arange(G) + .5) / G); zn = np.full((G, G), 1e9); kn = np.full((G, G), -1)
        for k in cand:
            a, bb, c = A[k], B[k], C[k]; w0 = ((bb[0] - X) * (c[1] - Y) - (bb[1] - Y) * (c[0] - X)) / area[k]; w1 = ((c[0] - X) * (a[1] - Y) - (c[1] - Y) * (a[0] - X)) / area[k]; w2 = 1 - w0 - w1
            ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0); zz = np.where(ins, 1 / (w0 / a[2] + w1 / bb[2] + w2 / c[2]), 1e9); better = zz < zn; zn = np.where(better, zz, zn); kn = np.where(better, k, kn)
        c = np.array([x + .5, y + .5]); dS, eS = dist(S, oS, c); dPc, eP = dist(S, oP, c); dL, eL = dist(S, lip, c); a, b = cols.get((tick, x, y), (None, None))
        print('tick %d, dot px %d,%d: nearest one-triangle edge of the skin %.2f px off (%s), of the piece %.2f px off (%s); the lips\' line %.2f px off; colours %s against %s, one sample of four would be %s' % (tick, x, y, dS, eS, dPc, eP, dL, a.astype(int).tolist() if a is not None else '?', b.astype(int).tolist() if b is not None else '?', (4 * a - 3 * b).astype(int).tolist() if a is not None else '?'))
        for k, n in Counter(kn.ravel().tolist()).most_common():
            if k < 0: print('     no facing skin: %d places' % n); continue
            s = S[T[k], :2]; L = [np.linalg.norm(s[i] - s[(i + 1) % 3]) for i in range(3)]; print('     skin triangle %d (points %s): %d places; longest side %.1f px, least height %.2f px' % (k, ' '.join(map(str, T[k])), n, max(L), abs(area[k]) / max(L)))
    if len(dots) > 2:
        Q = np.array(dots, float) + .5; m = Q.mean(0); u = np.linalg.svd(Q - m)[2][0]; off = np.abs((Q - m) @ np.array([-u[1], u[0]])); print('tick %d: the %d dots against one straight line through them: at most %.2f px off it; the line runs %.1f px' % (tick, len(dots), off.max(), np.ptp((Q - m) @ u)))
