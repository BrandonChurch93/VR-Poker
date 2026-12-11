#!/usr/bin/env python3
"""ring_points_at_a_face_beside_the_carried_rest_corners_on_a_fitted_file.py: a READER of one FITTED head file. Changes nothing.

    python3 -B second_builder/ring_points_at_a_face_beside_the_carried_rest_corners_on_a_fitted_file.py --glb FITTED.glb [--out r.json]

A NEW FILE beside opening_as_a_loop_and_upper_row_by_the_corners_at_a_face_on_a_fitted_file.py (left as it is). It finds the
opening's ring and its two REST corners by that file's own lines, copied here unchanged (its lines 21 to 73), and then says
only this, at that file's two faces:
- on each side, WHICH point of the ring stands farthest out in x AT THAT FACE, its place (mm), and whether it is the rest
  corner carried there; and how far out of the carried rest corner it stands (mm in x; 0 where it is the same point);
- on each side, every point of the ring within 10 mm in x of the carried rest corner at that face, in the ring's own order
  walked from that corner both ways: steps along the ring from the corner, which arc (upper or lower, by the greater mean y
  at that face; the corner belongs to both and is written `corner`), the file's point, x, y, z (mm), and y less the corner's y.
A READ OF A FITTED FILE: it calls nothing MET. No still, no trace, no draw. Straight numbers of points in the head's own frame;
it does NOT say what the page or a seat draws, nor how an opening looks."""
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
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/' + os.path.basename(__file__),
           firstLine='A READ OF A FITTED FILE: it calls nothing MET. Points of the ring in the head\'s own frame; not what a seat draws.',
           head=dict(file=os.path.basename(a.glb), sha256=hashlib.sha256(open(a.glb, 'rb').read()).hexdigest()),
           loopsPoints=len(loop), loopIsOneSimpleRing=bool(simple and len(order) == len(loop)),
           cornersAtRest=dict(plusX=dict(point=int(idx[cp]), mm=[round(float(v), 1) for v in R[cp]]), minusX=dict(point=int(idx[cm]), mm=[round(float(v), 1) for v in R[cm]])), faces={})
for fname, w in FACES.items():
    Q = posed(H, w, idx); upper = 0 if Q[arcs[0]][:, 1].mean() > Q[arcs[1]][:, 1].mean() else 1
    inarc = [set(arcs[0]), set(arcs[1])]; f = dict(weights=w, sides={})
    for side, ci, sgn in (('plusX', cp, 1.0), ('minusX', cm, -1.0)):
        far = int(np.argmax(sgn * Q[:, 0])); c = Q[ci]; near_ = []
        for k in range(n):
            if abs(Q[k, 0] - c[0]) > 10.0: continue
            steps = min((k - ci) % n, (ci - k) % n)
            name = 'corner' if k == ci else ('upper' if k in inarc[upper] else 'lower')
            near_.append(dict(stepsAlongTheRingFromTheCorner=steps, arc=name, point=int(idx[k]), mm=[round(float(v), 2) for v in Q[k]], yLessTheCornersY=round(float(Q[k, 1] - c[1]), 2)))
        near_.sort(key=lambda r: (r['arc'] != 'corner', r['arc'], r['stepsAlongTheRingFromTheCorner']))
        f['sides'][side] = dict(carriedRestCorner=dict(point=int(idx[ci]), mm=[round(float(v), 2) for v in c]),
                                farthestOutAtThatFace=dict(point=int(idx[far]), mm=[round(float(v), 2) for v in Q[far]], isTheRestCorner=bool(far == ci),
                                                           outOfTheCarriedRestCornerMm=round(float(sgn * (Q[far, 0] - c[0])), 2)),
                                ringsPointsWithin10MmInX=near_)
    out['faces'][fname] = f
print(json.dumps(out, indent=1))
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
