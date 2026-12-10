#!/usr/bin/env python3
"""slit_points_behind_read.py <draw A folder> <draw B folder> <placed film glb> <made film glb> -- run in the head's tree.
A READ BY FILES ALONE, a count with NO BAR; no make, no draw, no file written (named to the lead in Report 150).
For each of the four CLOSE stills and each of the six points (5798, 5810, 5888, 5887, 5886, 27816): the px (their middles) OUTSIDE
the slit's place that a triangle of the point covers on the placed film, and at each such px: is a triangle of the point the nearest
to the eye there, what part is nearest if not, and what part stands next behind the point's triangle. The map is the FIT of
slit_points_reach_read.py (the best fit under 0.05 px). "Nearest" is by the fit's depth; facing is not read (the page's material
and its culling are not read here), so "covered and nearest" is what the eye could see of it, not what the page draws.
"""
import sys, json, struct
sys.dont_write_bytecode = True; sys.path.insert(0, 'pipeline/heads/vince/tripo')
import numpy as np, mouth_read as mr
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation
from collections import Counter
A, B, PLACED, MADE = sys.argv[1:5]; SIX = (5798, 5810, 5888, 5887, 5886, 27816)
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
for still in ('vince_film_close_rest.png', 'vince_film_close_smile.png', 'vince_film_close_laugh.png', 'vince_film_close_speak_t14.png'):
    ra, rb = rec(A, still), rec(B, still); PA, PB = posed(ga, ra['shapes']), posed(gb, rb['shapes'])
    pts = [(PA[int(k)], v) for k, v in ra['foldRead']['fourPx'].items()] + [(PB[i], rb['foldRead']['fourPx'][str(i)]) for i in (5798, 5810)]
    X3 = np.array([p for p, _ in pts]); X2 = np.array([v for _, v in pts], float); c3 = X3.mean(0)
    def proj(q, P):
        R = Rotation.from_rotvec(q[:3]).as_matrix(); d = (P - c3) * 1000.0
        return np.stack([q[4] + q[3] * d @ R[0], q[5] - q[3] * d @ R[1]], -1), d @ R[2]
    best = None; rng = np.random.default_rng(1)
    for k in range(300):
        q0 = np.concatenate([Rotation.random(random_state=int(rng.integers(1 << 30))).as_rotvec(), [3.0], X2.mean(0)])
        r = least_squares(lambda q: (proj(q, X3)[0] - X2).ravel(), q0); mx = float(np.abs(r.fun).max())
        if r.x[3] > 0 and (best is None or mx < best[0]): best = (mx, r.x)
    mx, q = best; assert mx < 0.05; p2, z = proj(q, PA); tp = p2[T]
    five = np.array([ra['foldRead']['fourPx'][str(i)] for i in (5798, 5810, 5886, 5887, 5888)]); x0, y0 = np.floor(five.min(0)).astype(int) - 4; x1, y1 = np.floor(five.max(0)).astype(int) + 4
    def stack(x, y):
        out = []
        for t in np.nonzero((tp[:, :, 0].min(1) <= x) & (tp[:, :, 0].max(1) >= x) & (tp[:, :, 1].min(1) <= y) & (tp[:, :, 1].max(1) >= y))[0]:
            a, bb, c = tp[t]; den = (bb[1] - c[1]) * (a[0] - c[0]) + (c[0] - bb[0]) * (a[1] - c[1])
            if abs(den) < 1e-12: continue
            la = ((bb[1] - c[1]) * (x - c[0]) + (c[0] - bb[0]) * (y - c[1])) / den; lb = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / den; lc = 1 - la - lb
            if la >= 0 and lb >= 0 and lc >= 0: out.append((float(la * z[T[t][0]] + lb * z[T[t][1]] + lc * z[T[t][2]]), int(t)))
        return sorted(out, reverse=True)
    print('\n%s: the slit\'s place x %d..%d y %d..%d; the fit\'s greatest miss %.3f px, %.3f px a mm' % (still, x0, x1, y0, y1, mx, q[3]))
    for pt in SIX:
        own = set(np.nonzero((T == pt).any(1))[0].tolist()); px = set()
        for t in own:
            for X in range(int(np.floor(tp[t][:, 0].min())) - 1, int(np.ceil(tp[t][:, 0].max())) + 1):
                for Y in range(int(np.floor(tp[t][:, 1].min())) - 1, int(np.ceil(tp[t][:, 1].max())) + 1):
                    if not (x0 <= X <= x1 and y0 <= Y <= y1): px.add((X, Y))
        cov = 0; near = 0; front = Counter(); back = Counter(); where = []
        for X, Y in sorted(px):
            st = stack(X + 0.5, Y + 0.5); mine = [i for i, (_, t) in enumerate(st) if t in own]
            if not mine: continue
            cov += 1
            if mine[0] == 0: near += 1; where.append((X, Y))
            else: front[partOf(st[0][1])] += 1
            rest = [t for _, t in st[mine[0] + 1:] if t not in own]; back[partOf(rest[0]) if rest else 'nothing'] += 1
        print('  point %5d: px outside the box covered by its triangles: %d; of them its triangle is the nearest at %d%s; where it is not, the nearest is: %s; next behind its triangle (all %d): %s' % (pt, cov, near, (' (x %d..%d y %d..%d)' % (min(w[0] for w in where), max(w[0] for w in where), min(w[1] for w in where), max(w[1] for w in where))) if where else '', dict(front) or 'none', cov, dict(back) or 'none'))
