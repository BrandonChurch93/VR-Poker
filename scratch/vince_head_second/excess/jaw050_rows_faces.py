#!/usr/bin/env python3
"""jaw050_rows_faces.py <tier> <line10_rim_more.py> <line10_rim_sum.py> <line10_rims.py> <weights.jsonl of a draw> <the game tree's src/faces/names.ts>
Run in the head's tree. A READ BY FILES ALONE; no make, no draw, no file written, NO BAR. The two other rows of
tests/faces.head.vince.test.ts that read the face LAUGH_AT_JAW_050 (jawOpen 0.50), read on that face and on the page's own
laugh at its peak (C6.21 as read back from the page in the named weights.jsonl), the placed pair:
 (405) the skin behind the lower lip over the lip's rim within 36 mm of the middle: the row's own code carried line for line
       (points, rim edges, how many stand over 0.5 mm over the rim, the highest);
 (585) the toothpick on the lower lip: the stick as line10_rim_more.py lays it (carried by running it; the test's stickOf with
       OWN_POSE.Vince), how far it stands clear of the lower jaw's skin; each triangle read at 66 places, NOT the row's own
       measure to the triangle, so the row's face is printed first to lay beside the row's own print.
The row's face comes first in both, before any other number is read."""
import sys, io, json, contextlib
sys.dont_write_bytecode = True
import numpy as np
tier = sys.argv[1]; ns = {'__name__': 'carried'}; old = sys.argv; sys.argv = ['x', tier] + old[3:]
with contextlib.redirect_stdout(io.StringIO()) as o: exec(compile(open(old[2]).read(), old[2], 'exec'), ns)
sys.argv = old; print(o.getvalue().splitlines()[0])
P0, D, LAUGH, T, part, num, behind, names, stick, bc, skinT = (ns[k] for k in 'P0 D LAUGH T part num behind names stick bc skinT'.split())
def pose(face):
    P = P0.copy()
    for k in names:
        w = face.get(k, 0)
        if w: P = (P + D[k] * np.float32(w)).astype(np.float32)
    return P.astype(np.float64)
step = np.linalg.norm(D['jawOpen'].astype(np.float64), axis=1); skin = part == num['skin']; lower = skin & (step >= 0.5 * step.max()); fold = lower & behind; shows = lower & ~behind
rim = [(c[e], c[(e + 1) % 3]) for c in T if fold[c].any() for e in range(3) if shows[c[e]] and shows[c[(e + 1) % 3]]]; ra = np.array([a for a, b in rim]); rb = np.array([b for a, b in rim])
def row405(face):
    Q = pose(face); pts = over = 0; high = -np.inf; xa, xb, ya, yb = Q[ra, 0], Q[rb, 0], Q[ra, 1], Q[rb, 1]
    for i in np.nonzero(fold & (np.abs(Q[:, 0]) < 0.036))[0]:
        pts += 1; x = Q[i, 0]; ok = (x >= np.minimum(xa, xb) - 5e-5) & (x <= np.maximum(xa, xb) + 5e-5)
        if not ok.any(): continue
        u = np.where(np.abs(xb - xa) < 1e-12, 0, np.clip((x - xa) / np.where(np.abs(xb - xa) < 1e-12, 1, xb - xa), 0, 1)); y = (ya + u * (yb - ya))[ok].max(); st = Q[i, 1] - y; high = max(high, st); over += st > 0.0005
    return '%d points of the lower lip\'s fold within 36 mm of the middle, %d rim edges; %d stand over 0.5 mm over the rim, the highest %.2f mm' % (pts, len(rim), over, high * 1000)
low = skinT[(step[skinT] >= 0.5 * step.max()).all(1)]
def row585(face):
    inner, d, length, rad, along = stick(face); P = pose(face); c = P[low].mean(1); nearT = low[(np.abs(c - along.mean(0)) < 0.045).all(1)]; S = (bc[None, :, :, None] * P[nearT][:, None, :, :]).sum(2).reshape(-1, 3)
    dd = np.array([np.linalg.norm(S - p, axis=1).min() for p in along]); k = int(dd.argmin())
    return 'the toothpick (%.2f mm long, radius %.2f mm) stands %.2f mm clear of the lower jaw\'s skin at %.1f mm along from its inner end (the bar of the row: no more than 0.50 clear, no more than 0.30 in)' % (length * 1000, rad * 1000, (dd[k] - rad) * 1000, k * 0.5)
rows = [json.loads(l) for l in open(old[5])]; lg = [r for r in rows if r.get('lineId') == 'C6.21'][0]
page = {k: v for k, v in lg['shapes'].items() if k.startswith(('jaw', 'mouth', 'cheek', 'nose', 'vince_', 'brow', 'eye'))}
print('  the page\'s own peak (C6.21, tick %d), every shape read back: %s' % (lg['tick'] - lg['lineSince'], ', '.join('%s %.4g' % kv for kv in page.items())))
for nm, face in (('THE ROW\'S FACE (LAUGH_AT_JAW_050)', LAUGH), ('THE PAGE\'S OWN PEAK', page)):
    print('  (405) %s: %s' % (nm, row405(face))); print('  (585) %s: %s' % (nm, row585(face)))
