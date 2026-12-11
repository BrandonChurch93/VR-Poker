#!/usr/bin/env python3
"""opening_as_a_loop_and_upper_row_by_the_corners_at_a_face_on_a_fitted_file.py: a READER of one FITTED head file. Changes nothing.

    python3 -B second_builder/opening_as_a_loop_and_upper_row_by_the_corners_at_a_face_on_a_fitted_file.py --glb FITTED.glb [--out r.json]

A NEW FILE beside opening_and_upper_row_by_the_corners_at_a_face_on_a_fitted_file.py, whose rule did not part the edge into an
upper and a lower lip (it called 87 of 92 points lower); that file is left as it was and its numbers say nothing of the opening.
A READ OF A FITTED FILE: it calls nothing MET. No still, no trace, no draw. It does NOT say what the page or a seat draws.
Straight from the front in the head's own frame (x and y alone: no depth, no skin in front of the opening, no seat's turn).
- The skin (mark _PART 0) is welded by REST place (0.001 mm). Its rows' edges used by one row alone are the skin's open rims.
  The opening's rim is the closed loop of such edges that holds the most points within 0.01 mm at rest of the fit's piece 5.
- The loop's two CORNERS are its points farthest out in +x and -x AT REST. They part the loop into two arcs; at each face the
  arc whose mean y is the greater is called the UPPER lip's edge, the other the LOWER.
- Two faces, by the files' shapes with weights typed here: the test's laugh (jawOpen 0.5, mouthSmile 1, mouthLowerDown 1,
  cheekSquint 0.75; shapes.test.mjs LAUGH) and the laugh's peak (jawOpen 0.6, the same pairs, mouthUpperUp 0.25).
- At each face, for each corner (the REST corner's point where the face carries it) and at 1, 2, 3, 4, 6, 8 mm inward in x: the
  upper edge's y (the LEAST y where the upper arc crosses that x), the lower edge's y (the GREATEST y where the lower arc crosses
  it), their difference (the opening's height, mm; under 0 where the arcs cross over), and the draw teeth_upper's points within
  0.75 mm of that x with its own shapes laid on: how many, their least and greatest y, and the mm of that span between the edges.
The row's span is of ALL the draw's points at that x, not of what an eye sees."""
import argparse, hashlib, json, os, sys
from collections import defaultdict
import numpy as np
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); UP = os.path.dirname(HERE); sys.path.insert(0, UP); sys.dont_write_bytecode = True
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out'); a = ap.parse_args()
PAIR = lambda n, w: {n + 'Left': w, n + 'Right': w}
FACES = {"the test's laugh": dict(jawOpen=0.5, **PAIR('mouthSmile', 1), **PAIR('mouthLowerDown', 1), **PAIR('cheekSquint', 0.75)),
         "the laugh's peak": dict(jawOpen=0.6, **PAIR('mouthSmile', 1), **PAIR('mouthLowerDown', 1), **PAIR('cheekSquint', 0.75), **PAIR('mouthUpperUp', 0.25))}
J, B = glbio.load(a.glb); H = glbio.read_mesh(J, B, 'head'); U = glbio.read_mesh(J, B, 'teeth_upper'); assert 'part' in H, 'not a fitted file'
P0 = H['P']; part = np.round(np.asarray(H['part'], float).reshape(len(P0), -1)[:, 0]).astype(int)
_, wid = np.unique(np.round(P0 * 1e6).astype(np.int64), axis=0, return_inverse=True); wid = wid.reshape(-1)
T = H['T']; T0 = T[(part[T] == 0).all(axis=1)]; W = wid[T0]
cnt = defaultdict(int)
for t in W:
    for i, j in ((0, 1), (1, 2), (2, 0)):
        if t[i] != t[j]: cnt[(min(t[i], t[j]), max(t[i], t[j]))] += 1
adj = defaultdict(list)
for (i, j), c in cnt.items():
    if c == 1: adj[i].append(j); adj[j].append(i)
five = np.nonzero(part == 5)[0]; skin = np.nonzero(part == 0)[0]
dist, _ = cKDTree(P0[five]).query(P0[skin]); near = set(wid[skin[dist * 1000.0 <= 0.01]].tolist())
seen = set(); loops = []
for s in list(adj):
    if s in seen: continue
    comp = []; stack = [s]; seen.add(s)
    while stack:
        v = stack.pop(); comp.append(v)
        for n in adj[v]:
            if n not in seen: seen.add(n); stack.append(n)
    loops.append(comp)
loop = max(loops, key=lambda c: len(near & set(c))); simple = all(len(adj[v]) == 2 for v in loop)
order = [loop[0]]; prev = None
while True:
    v = order[-1]; nxt = [n for n in adj[v] if n != prev and n not in order[1:]]
    nxt = [n for n in nxt if n != order[0] or len(order) > 2]
    if not nxt or nxt[0] == order[0]: break
    prev = v; order.append(nxt[0])
rep = {}                                                       # one file point for each welded point
for i in skin: rep.setdefault(int(wid[i]), int(i))
idx = np.array([rep[v] for v in order]); R = P0[idx] * 1000.0
cp, cm = int(np.argmax(R[:, 0])), int(np.argmin(R[:, 0])); n = len(order)
def arc(i, j):
    out = [i]
    while out[-1] != j: out.append((out[-1] + 1) % n)
    return out
arcs = [arc(cp, cm), arc(cm, cp)]
def posed(M, w, rows=None):
    P = M['P'].copy(); names = list(M['names'])
    for nm, v in w.items():
        if nm in names: P = P + v * M['S'][names.index(nm)]
    return (P if rows is None else P[rows]) * 1000.0
def crossings(Q, x):
    ys = []
    for k in range(len(Q) - 1):
        x0, x1 = Q[k, 0], Q[k + 1, 0]
        if (x0 - x) * (x1 - x) <= 0 and x0 != x1: ys.append(float(Q[k, 1] + (Q[k + 1, 1] - Q[k, 1]) * (x - x0) / (x1 - x0)))
    return ys
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/opening_as_a_loop_and_upper_row_by_the_corners_at_a_face_on_a_fitted_file.py',
           firstLine='A READ OF A FITTED FILE: it calls nothing MET. Straight from the front in the head\'s own frame; not what a seat draws.',
           head=dict(file=os.path.basename(a.glb), sha256=hashlib.sha256(open(a.glb, 'rb').read()).hexdigest()),
           skinsOpenRims=len(loops), loopsPoints=len(loop), loopWalked=len(order), loopIsOneSimpleRing=bool(simple and len(order) == len(loop)),
           loopsPointsNearPiece5=len(near & set(loop)), pointsNearPiece5InAll=len(near),
           cornersAtRest=dict(plusX=dict(point=int(idx[cp]), mm=[round(float(v), 1) for v in R[cp]]), minusX=dict(point=int(idx[cm]), mm=[round(float(v), 1) for v in R[cm]])),
           arcsPoints=[len(arcs[0]), len(arcs[1])], upperRowsShapes=list(U['names']), faces={})
for fname, w in FACES.items():
    Q = posed(H, w, idx); Tt = posed(U, w); A = [Q[arcs[0]], Q[arcs[1]]]; ui = 0 if A[0][:, 1].mean() > A[1][:, 1].mean() else 1; up, lo = A[ui], A[1 - ui]
    f = dict(weights=w, upperArcsMeanY=round(float(up[:, 1].mean()), 2), lowerArcsMeanY=round(float(lo[:, 1].mean()), 2),
             upperRowsXFromTo=[round(float(Tt[:, 0].min()), 1), round(float(Tt[:, 0].max()), 1)], sides={})
    for side, ci, sgn in (('plusX', cp, 1.0), ('minusX', cm, -1.0)):
        cx = float(Q[ci, 0]); rows = {}
        for inward in (1, 2, 3, 4, 6, 8):
            x = cx - sgn * inward; yu_, yl_ = crossings(up, x), crossings(lo, x); k = np.abs(Tt[:, 0] - x) <= 0.75
            r = dict(x=round(x, 1), rowsPointsAtThatX=int(k.sum()))
            if yu_ and yl_:
                yu, yl = min(yu_), max(yl_); r.update(upperEdgeY=round(yu, 2), lowerEdgeY=round(yl, 2), openingMm=round(yu - yl, 2))
                if k.any():
                    tb, tt = float(Tt[k, 1].min()), float(Tt[k, 1].max())
                    r.update(rowsLeastY=round(tb, 2), rowsGreatestY=round(tt, 2), rowsSpanBetweenTheEdgesMm=round(max(0.0, min(yu, tt) - max(yl, tb)), 2))
            else: r.update(noCrossing=True)
            rows['%d mm inward' % inward] = r
        f['sides'][side] = dict(cornerAtThatFaceMm=[round(float(v), 1) for v in Q[ci]], inward=rows)
    out['faces'][fname] = f
print(json.dumps(out)[:300])
if a.out: open(a.out, 'w').write(json.dumps(out, indent=1) + '\n')
