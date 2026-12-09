#!/usr/bin/env python3
"""closetable.py <pair x film.glb> <closed film.glb (VT69)> <closing-off film.glb (VT70)> <out.json>: the lead's B4553 (1): one table for Vince's head's builder:
the points of pair x's film skin that the fit's close_rest_lips moves, each with its place as closed (to 0.001 mm). No draw. A fitted row is a point not of the
mouth's piece (_PART 0 or over 5) that stands farther than 0.01 mm from every point of pair x (restskin.py's rule); the same row of the closing-off file gives
its place before the closing and, by the nearest point, pair x's rows at that place (every row of pair x within 0.001 mm: a seam holds more than one).
The closing also takes d/giveBackClosingAtJawOpen off jawOpen's delta on the same rows (fit_mouth.py 3b); both deltas are printed. Places are the file's, in mm."""
import sys, json, numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, 'pipeline/mouth'); import glbio
def rd(p):
    g, b = glbio.load(p); d = glbio.read_draw(g, b, 'head'); return d['attrs']['POSITION'].astype(float) * 1000.0, np.round(d['attrs']['_PART'][:, 0]).astype(int), d['names'], d['targets']
X, xp, xn, xt = rd(sys.argv[1]); C, cp, cn, ct = rd(sys.argv[2]); O, op, on, ot = rd(sys.argv[3]); tx = cKDTree(X)
assert len(C) == len(O) and (cp == op).all(), "the two fitted files do not hold the same rows"
m = (cp == 0) | (cp > 5); dist, _ = tx.query(C); rows = np.nonzero(m & (dist > 0.01))[0]
ja_c = np.asarray(ct[cn.index('jawOpen')]) * 1000.0; ja_o = np.asarray(ot[on.index('jawOpen')]) * 1000.0; ja_x = np.asarray(xt[xn.index('jawOpen')]) * 1000.0
others = max(float(np.abs(np.asarray(ct[i]) - np.asarray(ot[on.index(n)])).max()) * 1000.0 for i, n in enumerate(cn) if n != 'jawOpen' and n in on)
out = []; print("rows %d; the fitted files hold %d points, pair x %d" % (len(rows), len(C), len(X)))
print("the closed file against the closing-off file, every row of every part: rest places differ on %d rows; jawOpen's delta differs on %d rows; the greatest difference of any other shape's delta %.4f mm"
      % ((np.abs(C - O).max(1) > 1e-4).sum(), (np.abs(ja_c - ja_o).max(1) > 1e-4).sum(), others))
print("fitted row | pair x rows | pair x's place x y z | closed place x y z | move x y z | length | jawOpen delta of pair x | jawOpen delta as closed")
for r in rows:
    px = sorted(tx.query_ball_point(O[r], 0.001)); assert px, "no point of pair x at the closing-off place of row %d" % r
    assert np.abs(ja_x[px[0]] - ja_o[r]).max() < 1e-3, "jawOpen of the closing-off file is not pair x's at row %d" % r
    mv = C[r] - X[px[0]]
    out.append({"fittedRow": int(r), "pairXRows": [int(i) for i in px], "part": int(cp[r]), "pairXMm": [round(float(v), 4) for v in X[px[0]]], "closedMm": [round(float(v), 4) for v in C[r]],
                "moveMm": [round(float(v), 4) for v in mv], "lengthMm": round(float(np.linalg.norm(mv)), 4), "jawOpenDeltaPairXMm": [round(float(v), 4) for v in ja_x[px[0]]],
                "jawOpenDeltaClosedMm": [round(float(v), 4) for v in ja_c[r]]})
    f = lambda v: "%8.3f %8.3f %8.3f" % tuple(v)
    print("%5d | %s | %s | %s | %s | %.3f | %s | %s" % (r, ",".join(map(str, px)), f(X[px[0]]), f(C[r]), f(mv), np.linalg.norm(mv), f(ja_x[px[0]]), f(ja_c[r])))
L = np.array([o["lengthMm"] for o in out]); M = np.array([o["moveMm"] for o in out])
print("length: least %.3f, median %.3f, most %.3f mm; the greatest move along x %.4f, y %.4f, z %.4f mm; rows moved up %d, down %d" % (L.min(), np.median(L), L.max(), *np.abs(M).max(0), (M[:, 1] > 0).sum(), (M[:, 1] < 0).sum()))
json.dump({"what": "pair x's film skin points moved by the mouth fit's close_rest_lips, and where each stands closed; mm in the file's space; jawOpen's delta on the same rows", "pairX": sys.argv[1], "closed": sys.argv[2], "points": out}, open(sys.argv[4], 'w'), indent=1)
