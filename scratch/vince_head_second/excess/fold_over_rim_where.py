#!/usr/bin/env python3
"""fold_over_rim_where.py <tier> <line10_rim_sum.py> <line10_rims.py> <weights.jsonl of a draw> -- run in the head's tree. A READ BY
FILES ALONE; no make, no draw, no file written, NO BAR. After jaw050_rows_faces.py: the points of the lower lip's fold that
stand over 0.5 mm over the lip's rim (the code of the row at the test's line 405, as carried there) on the row's face
(LAUGH_AT_JAW_050) and on the page's own laugh at its peak (C6.21 as read back from the page in the named weights.jsonl):
 where they stand (mm from the middle, by 6 mm steps; how far over the rim), and what the FRONT's picture (line 10's own
 picture, carried from line10_rim_sum.py with the triangle a cell shows) shows of them: the cells whose nearest surface is a
 skin triangle holding one of those points, and, beside, all cells that show the lower lip's fold (a skin triangle with a
 named point that jawOpen moves by half its greatest step or more) and whether such cells lie over the lip's rim's own cells."""
import sys, io, json, contextlib
sys.dont_write_bytecode = True
import numpy as np
tier = sys.argv[1]; ns = {'__name__': 'carried'}; old = sys.argv; sys.argv = ['x', tier, old[3]]
with contextlib.redirect_stdout(io.StringIO()) as o: exec(compile(open(old[2]).read(), old[2], 'exec'), ns)
sys.argv = old; print(o.getvalue().splitlines()[0])
P0, D, LAUGH, T, part, num, behind, names, picture, CELL = (ns[k] for k in 'P0 D LAUGH T part num behind names picture CELL'.split())
def pose(face):
    P = P0.copy()
    for k in names:
        w = face.get(k, 0)
        if w: P = (P + D[k] * np.float32(w)).astype(np.float32)
    return P.astype(np.float64)
step = np.linalg.norm(D['jawOpen'].astype(np.float64), axis=1); skin = part == num['skin']; lower = skin & (step >= 0.5 * step.max()); fold = lower & behind; shows = lower & ~behind
rim = [(c[e], c[(e + 1) % 3]) for c in T if fold[c].any() for e in range(3) if shows[c[e]] and shows[c[(e + 1) % 3]]]; ra = np.array([a for a, b in rim]); rb = np.array([b for a, b in rim])
foldT = np.array([skin[c].all() and fold[c].any() for c in T])
def read(nm, face):
    Q = pose(face); xa, xb, ya, yb = Q[ra, 0], Q[rb, 0], Q[ra, 1], Q[rb, 1]; st = np.full(len(Q), np.nan)
    for i in np.nonzero(fold & (np.abs(Q[:, 0]) < 0.036))[0]:
        x = Q[i, 0]; ok = (x >= np.minimum(xa, xb) - 5e-5) & (x <= np.maximum(xa, xb) + 5e-5)
        if ok.any(): u = np.where(np.abs(xb - xa) < 1e-12, 0, np.clip((x - xa) / np.where(np.abs(xb - xa) < 1e-12, 1, xb - xa), 0, 1)); st[i] = Q[i, 1] - (ya + u * (yb - ya))[ok].max()
    over = np.nan_to_num(st, nan=-1) > 0.0005; ax = np.abs(Q[:, 0]) * 1000
    print('  %s: %d points over 0.5 mm over the rim (his left %d, his right %d); mm from the middle, by 6 mm steps from 0 to 36: %s; over the rim by 0.5 to 1.0 mm: %d, 1.0 to 1.5: %d, over 1.5: %d' % (nm, over.sum(), (over & (Q[:, 0] > 0)).sum(), (over & (Q[:, 0] < 0)).sum(), [int((over & (ax >= a) & (ax < a + 6)).sum()) for a in range(0, 36, 6)], (over & (st <= 0.001)).sum(), (over & (st > 0.001) & (st <= 0.0015)).sum(), (over & (st > 0.0015)).sum()))
    pic = picture(Q); tri = pic['tri']; seen = tri >= 0; tt = np.where(seen, tri, 0); isFold = seen & foldT[tt]; holds = np.zeros(len(T), bool); holds[over[T].any(1)] = True; ofOver = seen & holds[tt] & foldT[tt]
    # a fold cell 'over the rim': in its column, some showing-skin cell of the lower lip lies under it and none lies over it
    lowT = np.array([shows[c].all() for c in T]); isLow = seen & lowT[tt]; hh = tri.shape[0]; rows_ = np.arange(hh)[:, None]
    topLow = np.where(isLow.any(0), isLow.argmax(0), hh); overRim = isFold & (rows_ < topLow[None, :]) & isLow.any(0)[None, :]
    print('      the front\'s picture (0.2 mm a cell): cells whose nearest surface is the lower lip\'s fold %d (%.1f mm2), of them in the opening %d; cells of fold triangles holding a point over the rim %d (%.1f mm2); fold cells with the lower lip\'s showing skin under them in their column and none over them %d (%.1f mm2), in %d columns (%.1f mm wide in all)' % (isFold.sum(), isFold.sum() * 0.04, (isFold & pic['patch']).sum(), ofOver.sum(), ofOver.sum() * 0.04, overRim.sum(), overRim.sum() * 0.04, overRim.any(0).sum(), overRim.any(0).sum() * 0.2))
rows = [json.loads(l) for l in open(old[4])]; lg = [r for r in rows if r.get('lineId') == 'C6.21'][0]
page = {k: v for k, v in lg['shapes'].items() if k in names}
read('THE ROW\'S FACE (LAUGH_AT_JAW_050)', LAUGH); read('THE PAGE\'S OWN PEAK (C6.21, tick %d)' % (lg['tick'] - lg['lineSince']), page)
