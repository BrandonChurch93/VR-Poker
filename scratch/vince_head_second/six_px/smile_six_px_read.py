#!/usr/bin/env python3
"""smile_six_px_read.py <draw A folder> <draw B folder> <placed film glb> <made film glb> -- run in the head's tree.
A READ BY FILES ALONE (lead's B5797 (5)): of which triangle and which part the 6 px of the closed build's close smile still are
(the joined set darker by over 10.0 Lum outside the slit's place, R7c), and how far that triangle stands from the slit box's edge.
No make, no draw, no file written. NO BAR: a count.

HOW. The two stills and the page's own record beside them (weights.jsonl: the page's shape weights of the still, and the px at which
the page's own mesh and camera put points 5798, 5810, 5886, 5887, 5888) are the draws A and B of rest_lips_skin_film.bars.txt, R7.
The page's record holds no camera matrix. So the picture's map is FITTED here: the head's points with the still's weights laid on
(as the page lays them: rest + weight x move, the mesh not skinned) are put through a turn, one scale and a shift (6 numbers) so
that the seven places the page printed (the five of draw A, and 5798 and 5810 of draw B, where they stand moved) fall on their px.
The fit's misses in px are printed; over a few mm at 0.9 m the camera's own perspective is under 0.05 px. It is a fit, said so.
A HARD FACT beside the fit: the two files differ only in the rest place of 5798 and 5810, so a px that differs between the stills
is drawn, in one still or the other, by a triangle with 5798 or 5810 at a corner (or by what such a triangle hid or uncovered).
"""
import sys, json, struct
sys.dont_write_bytecode = True; sys.path.insert(0, 'pipeline/heads/vince/tripo')
import numpy as np, mouth_read as mr
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation
from PIL import Image
A, B, PLACED, MADE = sys.argv[1:5]; STILL = 'vince_film_close_smile.png'
def rec(folder):
    for l in open(folder + '/weights.jsonl'):
        w = json.loads(l)
        if w['cell'].endswith(STILL): return w
ra, rb = rec(A), rec(B); assert ra['shapes'] == rb['shapes']
def posed(glb, shapes):
    g = mr.load(glb); h = g['head']; P = np.asarray(h['P'], np.float64).copy()
    for k, tg in zip(h['names'], h['targets']):
        w = shapes.get(k, 0)
        if w: P += np.asarray(g['acc'](tg['POSITION']), np.float64) * w
    return P, np.asarray(h['T']).reshape(-1, 3), np.asarray(h['part'])
PA, T, part = posed(PLACED, ra['shapes']); PB, T2, _ = posed(MADE, rb['shapes']); assert (T == T2).all()
b = open(PLACED, 'rb').read(); jl = struct.unpack_from('<I', b, 12)[0]; j = json.loads(b[20:20 + jl]); ex = [n for n in j['nodes'] if n.get('name') == 'head'][0]['extras']
num = ex['partNumbers']; name = {v: k for k, v in num.items()}; behind = np.zeros(len(PA), bool); behind[ex['skinBehindTheLips']] = True
def partOf(t):
    c = T[t]; p = {int(part[i]) for i in c}
    if p == {num['skin']}: return 'the skin behind the lips' if behind[c].any() else 'showing skin'
    return '/'.join(name[x] for x in sorted(p))
pts = [(PA[int(k)], v) for k, v in ra['foldRead']['fourPx'].items()] + [(PB[i], rb['foldRead']['fourPx'][str(i)]) for i in (5798, 5810)]
X3 = np.array([p for p, _ in pts]); X2 = np.array([v for _, v in pts], float); c3 = X3.mean(0)
def proj(q, P):
    R = Rotation.from_rotvec(q[:3]).as_matrix(); d = (P - c3) * 1000.0  # mm
    return np.stack([q[4] + q[3] * d @ R[0], q[5] - q[3] * d @ R[1]], -1), d @ R[2]
best = []
rng = np.random.default_rng(1)
for k in range(400):
    q0 = np.concatenate([Rotation.random(random_state=int(rng.integers(1 << 30))).as_rotvec(), [3.4], X2.mean(0)])
    r = least_squares(lambda q: (proj(q, X3)[0] - X2).ravel(), q0)
    if r.x[3] > 0: best.append((float(np.abs(r.fun).max()), float(np.sqrt((r.fun ** 2).mean())), r.x))
best.sort(key=lambda t: t[0])
# distinct fits by their view line
seen = []
for mx, rms, q in best:
    R = Rotation.from_rotvec(q[:3]).as_matrix()
    if all(np.abs(R - S).max() > 0.02 or abs(q[3] - s0) > 0.02 for S, s0, _, _, _ in seen): seen.append((R, q[3], mx, rms, q))
print('THE FIT (%d starts; distinct fits found: %d), each: greatest miss px, rms px, scale px a mm, the line toward the eye in the head\'s space:' % (len(best), len(seen)))
for R, s, mx, rms, q in seen[:6]: print('   greatest miss %.3f px, rms %.3f px, %.3f px a mm, toward the eye (%.3f, %.3f, %.3f), picture\'s right (%.3f, %.3f, %.3f)' % (mx, rms, s, *R[2], *R[0]))
fov = ra['foldRead']['camFov']; f_px = 360 / np.tan(np.radians(fov / 2)); print('   the page\'s camera: fov %.1f degrees over 720 px: %.1f px a radian; a scale of s px a mm is an eye at %.0f / s mm' % (fov, f_px, f_px))
SIX = [(518, 456), (520, 456), (521, 456), (517, 457), (518, 457), (519, 457)]; BOX = (499, 516, 454, 468)  # the slit's place of the still, as px.out printed it
ia = np.asarray(Image.open(A + '/' + STILL).convert('RGB')).astype(int); ib = np.asarray(Image.open(B + '/' + STILL).convert('RGB')).astype(int); L = lambda p: 0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2]
for x, y in SIX: assert L(ib[y, x]) - L(ia[y, x]) < -10.0
def shown(q, P, x, y, only=None):
    p2, z = proj(q, P); out = []
    cand = np.nonzero((np.abs(p2[T][:, :, 0] - x).min(1) < 40) & (np.abs(p2[T][:, :, 1] - y).min(1) < 40))[0]
    for t in cand:
        a, bb, c = p2[T[t]]; den = (bb[1] - c[1]) * (a[0] - c[0]) + (c[0] - bb[0]) * (a[1] - c[1])
        if abs(den) < 1e-12: continue
        la = ((bb[1] - c[1]) * (x - c[0]) + (c[0] - bb[0]) * (y - c[1])) / den; lb = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / den; lc = 1 - la - lb
        if la >= 0 and lb >= 0 and lc >= 0: out.append((float(la * z[T[t][0]] + lb * z[T[t][1]] + lc * z[T[t][2]]), int(t)))
    return sorted(out, reverse=True)
def boxdist(p2tri):
    # least distance in px from the triangle (its corners and sides, sampled) to the box; 0 if it reaches into it
    x0, x1, y0, y1 = BOX[0], BOX[1] + 1, BOX[2], BOX[3] + 1; best = 1e9
    for i in range(3):
        for u in np.linspace(0, 1, 201):
            p = p2tri[i] * (1 - u) + p2tri[(i + 1) % 3] * u; dx = max(x0 - p[0], 0, p[0] - x1); dy = max(y0 - p[1], 0, p[1] - y1); best = min(best, float(np.hypot(dx, dy)))
    return best
for n, (R, s, mx, rms, q) in enumerate(seen[:2]):
    print('\nBY FIT %d (greatest miss %.3f px):' % (n + 1, mx))
    for lab, P in (('draw A, the placed film', PA), ('draw B, the made film', PB)):
        print('  %s:' % lab); tally = {}
        for x, y in SIX:
            hit = shown(q, P, x + 0.5, y + 0.5)
            print('    px %d,%d (Lum %.1f -> %.1f): %s' % (x, y, L(ia[y, x]), L(ib[y, x]), '; '.join('triangle %d %s %s' % (t, T[t].tolist(), partOf(t)) + (' NEAREST' if i == 0 else ' behind by %.2f mm' % (hit[0][0] - z)) for i, (z, t) in enumerate(hit[:4])) or 'no triangle'))
            if hit: tally[hit[0][1]] = tally.get(hit[0][1], 0) + 1
        for t, k in sorted(tally.items(), key=lambda kv: -kv[1]):
            p2, _ = proj(q, P); tri = p2[T[t]]; d = boxdist(tri)
            print('    -> triangle %d %s, %s, nearest in %d of the 6 px; its corners at px %s; has 5798 or 5810 at a corner: %s; from the slit box\'s edge (x %d..%d, y %d..%d): %.2f px = %.2f mm in the picture\'s plane%s' % (t, T[t].tolist(), partOf(t), k, [[round(float(v), 2) for v in c] for c in tri], bool(set(T[t].tolist()) & {5798, 5810}), *BOX, d, d / s, ' (it reaches into the box)' if d == 0 else ''))
    p2, _ = proj(q, PA); p2b, _ = proj(q, PB)
    print('  THE TRIANGLES WITH 5798 OR 5810 AT A CORNER (the only ones that differ between the files), their corners in px in draw A | draw B, part:')
    for t in np.nonzero(np.isin(T, [5798, 5810]).any(1))[0]:
        print('    triangle %d %s %s: A %s | B %s; from the box\'s edge A %.2f px, B %.2f px' % (t, T[t].tolist(), partOf(t), [[round(float(v), 1) for v in c] for c in p2[T[t]]], [[round(float(v), 1) for v in c] for c in p2b[T[t]]], boxdist(p2[T[t]]), boxdist(p2b[T[t]])))
