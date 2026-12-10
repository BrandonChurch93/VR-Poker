#!/usr/bin/env python3
"""rest_lips_lower_four_inside.py <draw A folder> <draw B folder> <placed film glb> <made film glb> -- run in the head's tree.
The lead's B5805 (6), NO BAR: for each of the four CLOSE stills, the px INSIDE the slit's place that differ by over 10.0 Lum
between the two draws, and which triangles they are of. Writes nothing. Pushed before the make and before any draw of it.
The slit's place: the box of the five points' px in draw A's still widened by 4 px (the bars' words; rest_lips_skin_px.py's box).
"Which triangles": the page's record holds no camera matrix, so the picture's map is FITTED (a turn, one scale, a shift) on the px
the page printed for 5798, 5810, 5886, 5887, 5888 in draw A (placed film) and in draw B (made film); the fit's greatest miss is
printed. At each such px the triangle nearest to the eye at the px's middle is named in draw A and in draw B, with its part, and
whether it has one of the four moved points (5888, 5887, 5886, 27816) at a corner; where the nearest has none, the nearest
triangle of a moved point under it is named too. Facing and the page's smoothing are not read: it is a naming by a fit.
"""
import sys, json, struct
sys.dont_write_bytecode = True; sys.path.insert(0, 'pipeline/heads/vince/tripo')
import numpy as np, mouth_read as mr
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation
from PIL import Image
A, B, PLACED, MADE = sys.argv[1:5]; FOUR = {5888, 5887, 5886, 27816}
ga, gb = mr.load(PLACED), mr.load(MADE); T = np.asarray(ga['head']['T']).reshape(-1, 3); part = np.asarray(ga['head']['part'])
b = open(PLACED, 'rb').read(); jl = struct.unpack_from('<I', b, 12)[0]; j = json.loads(b[20:20 + jl]); ex = [n for n in j['nodes'] if n.get('name') == 'head'][0]['extras']
num = ex['partNumbers']; name = {v: k for k, v in num.items()}; behind = np.zeros(len(ga['head']['P']), bool); behind[ex['skinBehindTheLips']] = True
def partOf(t):
    c = T[t]; p = {int(part[i]) for i in c}
    if p == {num['skin']}: return 'skin behind the lips' if behind[c].all() else ('lip edge (behind and showing)' if behind[c].any() else 'showing skin')
    return '/'.join(name[x] for x in sorted(p))
def posed(g, shapes):
    h = g['head']; P = np.asarray(h['P'], np.float64).copy()
    for k, tg in zip(h['names'], h['targets']):
        w = shapes.get(k, 0)
        if w: P += np.asarray(g['acc'](tg['POSITION']), np.float64) * w
    return P
def rec(folder, still):
    for l in open(folder + '/weights.jsonl'):
        w = json.loads(l)
        if w['cell'].endswith(still): return w
L = lambda p: 0.2126 * p[..., 0] + 0.7152 * p[..., 1] + 0.0722 * p[..., 2]
for still in ('vince_film_close_rest.png', 'vince_film_close_smile.png', 'vince_film_close_laugh.png', 'vince_film_close_speak_t14.png'):
    ra, rb = rec(A, still), rec(B, still); assert ra['shapes'] == rb['shapes']; PA, PB = posed(ga, ra['shapes']), posed(gb, rb['shapes'])
    pts = [(PA[int(k)], v) for k, v in ra['foldRead']['fourPx'].items()] + [(PB[int(k)], v) for k, v in rb['foldRead']['fourPx'].items()]
    X3 = np.array([p for p, _ in pts]); X2 = np.array([v for _, v in pts], float); c3 = X3.mean(0)
    def proj(q, P):
        R = Rotation.from_rotvec(q[:3]).as_matrix(); d = (P - c3) * 1000.0
        return np.stack([q[4] + q[3] * d @ R[0], q[5] - q[3] * d @ R[1]], -1), d @ R[2]
    best = None; rng = np.random.default_rng(1)
    for k in range(300):
        q0 = np.concatenate([Rotation.random(random_state=int(rng.integers(1 << 30))).as_rotvec(), [3.0], X2.mean(0)])
        r = least_squares(lambda q: (proj(q, X3)[0] - X2).ravel(), q0); mx = float(np.abs(r.fun).max())
        if r.x[3] > 0 and (best is None or mx < best[0]): best = (mx, r.x)
    mx, q = best
    five = np.array([ra['foldRead']['fourPx'][str(i)] for i in (5798, 5810, 5886, 5887, 5888)]); x0, y0 = np.floor(five.min(0)).astype(int) - 4; x1, y1 = np.floor(five.max(0)).astype(int) + 4
    ia = np.asarray(Image.open(A + '/' + still).convert('RGB')).astype(float); ib = np.asarray(Image.open(B + '/' + still).convert('RGB')).astype(float); dl = L(ib) - L(ia)
    def stack(P, x, y):
        p2, z = proj(q, P); tp = p2[T]; out = []
        for t in np.nonzero((tp[:, :, 0].min(1) <= x) & (tp[:, :, 0].max(1) >= x) & (tp[:, :, 1].min(1) <= y) & (tp[:, :, 1].max(1) >= y))[0]:
            a, bb, c = tp[t]; den = (bb[1] - c[1]) * (a[0] - c[0]) + (c[0] - bb[0]) * (a[1] - c[1])
            if abs(den) < 1e-12: continue
            la = ((bb[1] - c[1]) * (x - c[0]) + (c[0] - bb[0]) * (y - c[1])) / den; lb = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / den; lc = 1 - la - lb
            if la >= 0 and lb >= 0 and lc >= 0: out.append((float(la * z[T[t][0]] + lb * z[T[t][1]] + lc * z[T[t][2]]), int(t)))
        return sorted(out, reverse=True)
    def say(st):
        if not st: return 'no triangle'
        t = st[0][1]; s = 'triangle %d %s %s%s' % (t, T[t].tolist(), partOf(t), ', OF A MOVED POINT' if set(T[t].tolist()) & FOUR else '')
        if not set(T[t].tolist()) & FOUR:
            for z, u in st[1:]:
                if set(T[u].tolist()) & FOUR: s += '; under it, %.2f mm behind, triangle %d %s %s of a moved point' % (st[0][0] - z, u, T[u].tolist(), partOf(u)); break
        return s
    inside = [(x, y) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1) if abs(dl[y, x]) > 10.0]
    alln = int((np.abs(ia - ib).max(2)[y0:y1 + 1, x0:x1 + 1] > 0).sum())
    print('\n%s: the slit\'s place x %d..%d y %d..%d; the fit\'s greatest miss %.3f px, %.3f px a mm; px inside that differ at all: %d; by over 10.0 Lum: %d (darker in the make %d, paler %d)' % (still, x0, x1, y0, y1, mx, q[3], alln, len(inside), sum(1 for x, y in inside if dl[y, x] < 0), sum(1 for x, y in inside if dl[y, x] > 0)))
    for x, y in inside:
        print('   px %d,%d: Lum %.1f -> %.1f (%+.1f) | draw A nearest: %s | draw B nearest: %s' % (x, y, L(ia[y, x]), L(ib[y, x]), dl[y, x], say(stack(PA, x + 0.5, y + 0.5)), say(stack(PB, x + 0.5, y + 0.5))))
