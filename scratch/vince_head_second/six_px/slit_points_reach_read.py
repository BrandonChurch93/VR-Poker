#!/usr/bin/env python3
"""slit_points_reach_read.py <draw A folder> <draw B folder> <placed film glb> <made film glb> -- run in the head's tree.
A READ BY FILES ALONE, a count with NO BAR; no make, no draw, no file written. Said to the lead in Report 149 as what I do meanwhile.
For each of the four CLOSE stills of draws A and B of rest_lips_skin_film.bars.txt: how far the triangles of each of the five points
of the form (5798, 5810 of the upper lip; 5888, 5887, 5886 of the lower) and of 27816 (the point standing at 5888's place) reach
past THE SLIT'S PLACE of that still (the box of the five points' px in draw A, widened by 4 px each way; the bars' own words).
The picture's map is FITTED as in smile_six_px_read.py (a turn, one scale, a shift; the page's record holds no camera matrix) on the
seven px the page printed (five of draw A; 5798 and 5810 of draw B). Where the five stand close together the fit is weak: every
distinct fit with a greatest miss under 0.05 px is printed, not the best alone, and the answer is the span over them.
"""
import sys, json, struct
sys.dont_write_bytecode = True; sys.path.insert(0, 'pipeline/heads/vince/tripo')
import numpy as np, mouth_read as mr
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation
A, B, PLACED, MADE = sys.argv[1:5]; SIX = (5798, 5810, 5888, 5887, 5886, 27816)
ga, gb = mr.load(PLACED), mr.load(MADE); T = np.asarray(ga['head']['T']).reshape(-1, 3); part = np.asarray(ga['head']['part'])
b = open(PLACED, 'rb').read(); jl = struct.unpack_from('<I', b, 12)[0]; j = json.loads(b[20:20 + jl]); ex = [n for n in j['nodes'] if n.get('name') == 'head'][0]['extras']
num = ex['partNumbers']; name = {v: k for k, v in num.items()}; behind = np.zeros(len(ga['head']['P']), bool); behind[ex['skinBehindTheLips']] = True
def partOf(t):
    c = T[t]; p = {int(part[i]) for i in c}
    if p == {num['skin']}: return 'skin behind the lips' if behind[c].all() else ('skin behind the lips and showing skin' if behind[c].any() else 'showing skin')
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
    ra, rb = rec(A, still), rec(B, still); assert ra['shapes'] == rb['shapes']; PA, PB = posed(ga, ra['shapes']), posed(gb, rb['shapes'])
    pts = [(PA[int(k)], v) for k, v in ra['foldRead']['fourPx'].items()] + [(PB[i], rb['foldRead']['fourPx'][str(i)]) for i in (5798, 5810)]
    X3 = np.array([p for p, _ in pts]); X2 = np.array([v for _, v in pts], float); c3 = X3.mean(0)
    def proj(q, P):
        R = Rotation.from_rotvec(q[:3]).as_matrix(); d = (P - c3) * 1000.0
        return np.stack([q[4] + q[3] * d @ R[0], q[5] - q[3] * d @ R[1]], -1)
    fits = []; rng = np.random.default_rng(1)
    for k in range(300):
        q0 = np.concatenate([Rotation.random(random_state=int(rng.integers(1 << 30))).as_rotvec(), [3.0], X2.mean(0)])
        r = least_squares(lambda q: (proj(q, X3) - X2).ravel(), q0)
        if r.x[3] > 0 and np.abs(r.fun).max() < 0.05:
            R = Rotation.from_rotvec(r.x[:3]).as_matrix()
            if all(np.abs(R - S).max() > 0.02 or abs(r.x[3] - s) > 0.02 for S, s, _, _ in fits): fits.append((R, r.x[3], float(np.abs(r.fun).max()), r.x))
    fits.sort(key=lambda f: f[2])
    five = np.array([ra['foldRead']['fourPx'][str(i)] for i in (5798, 5810, 5886, 5887, 5888)]); x0, y0 = np.floor(five.min(0)).astype(int) - 4; x1, y1 = np.floor(five.max(0)).astype(int) + 4
    print('\n%s: the slit\'s place x %d..%d y %d..%d; %d page shapes; distinct fits with a greatest miss under 0.05 px: %d' % (still, x0, x1, y0, y1, len(ra['shapes']), len(fits)))
    for n, (R, s, mx, q) in enumerate(fits[:4]):
        print('  FIT %d: greatest miss %.3f px, %.3f px a mm, toward the eye (%.3f, %.3f, %.3f)' % (n + 1, mx, s, *R[2])); p2 = proj(q, PA)
        for pt in SIX:
            tris = np.nonzero((T == pt).any(1))[0]; worst = (0.0, None, None, '')
            for t in tris:
                for c in T[t]:
                    x, y = p2[c]; out = [(x0 - x, 'left'), (x - (x1 + 1), 'right'), (y0 - y, 'above'), (y - (y1 + 1), 'below')]; d, side = max(out)
                    if d > worst[0]: worst = (float(d), int(t), int(c), side)
            past = sum(1 for t in tris if any(p2[c][0] < x0 or p2[c][0] > x1 + 1 or p2[c][1] < y0 or p2[c][1] > y1 + 1 for c in T[t]))
            print('    point %5d at px (%.1f, %.1f): %d triangles (%s), %d with a corner past the box; the farthest corner: %s' % (pt, *p2[pt], len(tris), ', '.join(sorted({partOf(t) for t in tris})), past, 'none past it' if worst[1] is None else 'point %d of triangle %d %s, %.1f px = %.2f mm past its %s edge' % (worst[2], worst[1], T[worst[1]].tolist(), worst[0], worst[0] / s, {'left': 'left', 'right': 'right', 'above': 'upper', 'below': 'lower'}[worst[3]])))
