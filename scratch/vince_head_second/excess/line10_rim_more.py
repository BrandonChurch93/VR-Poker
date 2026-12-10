#!/usr/bin/env python3
"""line10_rim_more.py <tier> <line10_rim_sum.py> <line10_rims.py> <weights.jsonl of a draw> <the game tree's src/faces/names.ts>
Run in the head's tree. A SUM BY FILES ALONE after line10_rim_sum.py (lead's B5870 (4)); no make, no draw, no file written, NO BAR.
The form is line10_rim_sum.py's, carried by running it (its shares a point are taken as it made them). Read here:
(1) per point of the form: the lift at jawOpen's full weight (A / 0.50 times its share) against jawOpen's own fall of that point:
    the greatest share of its fall taken back, and the points that would RISE as the jaw opens.
(2) the row's own picture in three other faces, at A 0 (the placed file), 3.0 and 4.5 mm: jawOpen alone at 1.0; the page's own
    mouth at C6.07's tick 14 and at the laugh's peak (the mouth, jaw and toothpick shapes read back from the page in the named
    weights.jsonl; no weight of src/faces is changed): the width, the opening at 0.04 and 0.076 of it from each corner, and the
    least opening over the columns from his left corner to 0.15 of the width (0 there would say the lips meet or cross).
(3) the toothpick in the row's laugh (jawOpen 0.50) as the test's stickOf lays it (rest + rideM, then the faces' own pose
    OWN_POSE.Vince read by words from the named names.ts, read only): how near its middle line passes the lower jaw's skin
    (triangles all of whose points jawOpen moves by half its greatest move or more, each read at 66 places: NOT the row's own
    measure to the triangle, so its number is printed beside the row's own for the placed file), at A 0, 3.0, 4.5; and how many
    of the form's points lie within the stick's radius and within twice its radius of the middle line."""
import sys, io, json, re, contextlib
sys.dont_write_bytecode = True
import numpy as np
tier = sys.argv[1]; ns = {'__name__': 'carried'}; old = sys.argv; sys.argv = ['x', tier, old[3]]
with contextlib.redirect_stdout(io.StringIO()) as o: exec(compile(open(old[2]).read(), old[2], 'exec'), ns)
sys.argv = old; print(o.getvalue().splitlines()[0]); print(o.getvalue().splitlines()[1])
P0, D, LAUGH, T, part, num, behind, CELL, names, wgt, moved, picture, reads = (ns[k] for k in 'P0 D LAUGH T part num behind CELL names wgt moved picture reads'.split()); g = ns['ns']['g']
def pose(face, A):
    P = P0.astype(np.float64).copy()
    for k in names:
        w = face.get(k, 0)
        if w: P = P + D[k].astype(np.float64) * w
    P[:, 1] += A / 1000 * wgt * face.get('jawOpen', 0) / LAUGH['jawOpen']; return P
# (1)
fall = -D['jawOpen'][:, 1].astype(np.float64) * 1000
print('  (1) THE LIFT AGAINST THE JAW\'S OWN FALL, the form\'s %d points (mm at jawOpen 1.0): the fall of these points %.1f to %.1f mm, median %.1f' % (moved.sum(), fall[moved].min(), fall[moved].max(), np.median(fall[moved])))
for A in (3.0, 4.5):
    lift = A / LAUGH['jawOpen'] * wgt; r = lift[moved] / np.maximum(fall[moved], 1e-9)
    print('      A %.1f: the lift at 1.0 up to %.1f mm; the greatest share of a point\'s own fall taken back %.2f; points with over half taken back %d; points that would rise as the jaw opens (over 1.00) %d' % (A, lift.max(), r.max(), (r > 0.5).sum(), (r > 1.0).sum()))
# (2)
rows = [json.loads(l) for l in open(old[4])]; mouth = lambda s: {k: v for k, v in s.items() if k.startswith(('jaw', 'mouth', 'viseme', 'cheek', 'nose', 'tongue', 'vince_'))}
speak = [r for r in rows if r.get('lineId') == 'C6.07'][0]; laugh = [r for r in rows if r.get('lineId') == 'C6.21'][0]
faces = [('jawOpen alone at 1.0', {'jawOpen': 1.0}), ('C6.07 at tick %d as the page read it back' % (speak['tick'] - speak['lineSince']), mouth(speak['shapes'])), ('the laugh at its peak (tick %d) as the page read it back' % (laugh['tick'] - laugh['lineSince']), mouth(laugh['shapes']))]
print('  (2) THE ROW\'S PICTURE IN OTHER FACES: face | A mm | wide mm | his left corner at 0.04, 0.076 | his right corner | least opening, his left corner to 0.15 of the width (mm, at share)')
for nm, face in faces:
    print('      %s: %s; shapes of these the file does not carry: %s' % (nm, ', '.join('%s %.4g' % kv for kv in face.items()), ', '.join(k for k in face if k not in names) or 'none'))
    for A in (0.0, 3.0, 4.5):
        pic = picture(pose(face, A)); w_, L, R = reads(pic); wide = pic['right'] - pic['left']; h = pic['patch'].sum(0)
        cols = range(int(pic['right'] - 0.15 * wide), pic['right'] - 2); least = min(cols, key=lambda c: h[c])
        print('        %.1f | %.1f | %.3f, %.3f | %.3f, %.3f | %.1f mm at %.3f' % (A, w_, L[0], L[1], R[0], R[1], h[least] * CELL * 1000, (pic['right'] - least) / wide))
# (3)
src = open(old[5]).read(); m = re.search(r'Vince:\s*\{\s*offsetM:\s*\[([^\]]+)\],\s*turnZRad:\s*\(([-0-9.]+)\s*\*\s*Math\.PI\)\s*/\s*180', src)
off = np.array([float(v) for v in m.group(1).split(',')]); turn = float(m.group(2)) * np.pi / 180
st = g['toothpick']; ride = st['node']['extras']['rideM']
def stick(face):
    at = np.array(st['node']['translation'], np.float64)
    for k, mv in ride.items():
        if face.get(k, 0): at = at + face[k] * np.array(mv[:3])
    Q = st['P'].astype(np.float64).copy(); c, s = np.cos(turn), np.sin(turn); x, y = Q[:, 0].copy(), Q[:, 1].copy(); Q[:, 0] = c * x - s * y; Q[:, 1] = s * x + c * y; Q += at + off
    mid = Q.mean(0); d = np.array([0.6, -0.3, 0.7])
    for _ in range(20): t = (Q - mid) @ d; d = (t[:, None] * (Q - mid)).sum(0); d /= np.linalg.norm(d)
    t = (Q - mid) @ d; lo, hi = t.min(), t.max(); rad = np.linalg.norm((Q - mid) - t[:, None] * d, axis=1).max()
    inner, outer = mid + lo * d, mid + hi * d
    if abs(inner[0]) > abs(outer[0]): inner, outer, d = outer, inner, -d
    return inner, d, hi - lo, rad, np.array([inner + tt * d for tt in np.arange(0, hi - lo + 1e-12, 0.0005)])
inner, d, length, rad, along = stick(LAUGH)
print('  (3) THE TOOTHPICK IN THE ROW\'S LAUGH: the pose read from %s: moved by (%s) mm, turned %.1f degrees about z; the stick %.2f mm long, radius %.2f mm; its inner end at (%s) mm, its line runs (%s)' % (old[5], ', '.join('%.2f' % (v * 1000) for v in off), turn * 180 / np.pi, length * 1000, rad * 1000, ', '.join('%.1f' % (v * 1000) for v in inner), ', '.join('%.2f' % v for v in d)))
bc = np.array([(i / 10, j / 10, 1 - i / 10 - j / 10) for i in range(11) for j in range(11 - i)]); skinT = T[(part[T] == num['skin']).all(1)]
def near(A):
    dJ = D['jawOpen'].astype(np.float64).copy(); dJ[:, 1] += A / 1000 * wgt / LAUGH['jawOpen']; step = np.linalg.norm(dJ, axis=1); low = skinT[(step[skinT] >= 0.5 * step.max()).all(1)]
    P = pose(LAUGH, A); c = P[low].mean(1); low = low[(np.abs(c - along.mean(0)) < 0.045).all(1)]; S = (bc[None, :, :, None] * P[low][:, None, :, :]).sum(2).reshape(-1, 3)
    best = (9, -1)
    for k, p in enumerate(along):
        dd = np.linalg.norm(S - p, axis=1).min()
        if dd < best[0]: best = (dd, k)
    pm = P[moved]; tt = np.clip((pm - inner) @ d, 0, length); dl = np.linalg.norm(pm - (inner + tt[:, None] * d), axis=1); sh = wgt[moved]
    return best, len(low), dl, sh, tt
for A in (0.0, 3.0, 4.5):
    (dd, k), nl, dl, sh, tt = near(A)
    print('      A %.1f: the middle line passes %.2f mm from the lower jaw\'s skin (%d triangles near), so the stick stands %.2f mm clear of it, at %.1f mm along; the form\'s points within the radius of the middle line %d (greatest share %.2f), within twice the radius %d (greatest share %.2f); the nearest of the form\'s points %.1f mm from the line at %.1f mm along, share %.2f' % (A, dd * 1000, nl, (dd - rad) * 1000, k * 0.5, (dl < rad).sum(), sh[dl < rad].max() if (dl < rad).any() else 0, (dl < 2 * rad).sum(), sh[dl < 2 * rad].max() if (dl < 2 * rad).any() else 0, dl.min() * 1000, tt[dl.argmin()] * 1000, sh[dl.argmin()]))
