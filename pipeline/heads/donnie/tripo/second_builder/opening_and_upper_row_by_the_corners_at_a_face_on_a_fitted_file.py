#!/usr/bin/env python3
"""opening_and_upper_row_by_the_corners_at_a_face_on_a_fitted_file.py: a READER of one FITTED head file. Changes nothing, judges nothing.

    python3 -B second_builder/opening_and_upper_row_by_the_corners_at_a_face_on_a_fitted_file.py --glb FITTED.glb [--out r.json]

A READ OF A FITTED FILE: it calls nothing MET. No still, no trace, no draw. It does NOT say what the page or a seat draws.
What it reads, in the head's own frame, straight from the front (x and y alone: no depth, no skin standing in front of the
opening, no seat's turn, no camera): at two faces laid on by the files' shapes with weights typed here,
  the test's laugh:  jawOpen 0.5, mouthSmileLeft/Right 1, mouthLowerDownLeft/Right 1, cheekSquintLeft/Right 0.75 (shapes.test.mjs LAUGH)
  the laugh's peak:  jawOpen 0.6, the same pairs, and mouthUpperUpLeft/Right 0.25 (lip_front_down.py LAUGH)
- the skin's edge at the opening: the skin's points (mark _PART 0) within 0.01 mm at REST of a point of the fit's piece 5. An
  edge point is called LOWER if jawOpen alone at 1 carries it down by over 2 mm, else UPPER.
- each side's corner: the edge point farthest out in x at that face (+x and -x).
- at 1, 2, 3, 4, 6 and 8 mm inward of each corner (in x): the upper edge's y and the lower edge's y by a straight line between
  the edge's neighbouring points in x; their difference (the opening's height, mm); the draw teeth_upper's points within 0.75 mm
  of that x, with its own shapes laid on by the same weights: their least and greatest y; and the mm of that span that lie
  between the two edges (0 where no point of the row stands at that x).
The row's span is of ALL the draw's points at that x (crowns and whatever else the draw holds), not of what an eye sees."""
import argparse, hashlib, json, os, sys
import numpy as np
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); UP = os.path.dirname(HERE); sys.path.insert(0, UP); sys.dont_write_bytecode = True
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out'); a = ap.parse_args()
PAIR = lambda n, w: {n + 'Left': w, n + 'Right': w}
FACES = {"the test's laugh": dict(jawOpen=0.5, **PAIR('mouthSmile', 1), **PAIR('mouthLowerDown', 1), **PAIR('cheekSquint', 0.75)),
         "the laugh's peak": dict(jawOpen=0.6, **PAIR('mouthSmile', 1), **PAIR('mouthLowerDown', 1), **PAIR('cheekSquint', 0.75), **PAIR('mouthUpperUp', 0.25))}
J, B = glbio.load(a.glb); H = glbio.read_mesh(J, B, 'head'); U = glbio.read_mesh(J, B, 'teeth_upper'); assert 'part' in H, 'not a fitted file'
part = np.round(np.asarray(H['part'], float).reshape(len(H['P']), -1)[:, 0]).astype(int); skin = np.nonzero(part == 0)[0]; five = np.nonzero(part == 5)[0]
dist, _ = cKDTree(H['P'][five]).query(H['P'][skin]); edge = skin[dist * 1000.0 <= 0.01]
lower = H['S'][list(H['names']).index('jawOpen')][edge, 1] * 1000.0 < -2.0
def posed(M, w):
    P = M['P'].copy(); names = list(M['names'])
    for n, v in w.items():
        if n in names: P = P + v * M['S'][names.index(n)]
    return P * 1000.0
def line(pts, x):
    o = np.argsort(pts[:, 0]); return float(np.interp(x, pts[o, 0], pts[o, 1]))
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/opening_and_upper_row_by_the_corners_at_a_face_on_a_fitted_file.py',
           firstLine='A READ OF A FITTED FILE: it calls nothing MET. Straight from the front in the head\'s own frame; not what a seat draws.',
           head=dict(file=os.path.basename(a.glb), sha256=hashlib.sha256(open(a.glb, 'rb').read()).hexdigest()),
           edgePoints=int(len(edge)), edgeLower=int(lower.sum()), edgeUpper=int((~lower).sum()), upperRowsShapes=list(U['names']), faces={})
for fname, w in FACES.items():
    P = posed(H, w); T = posed(U, w); E = P[edge]; up, lo = E[~lower], E[lower]; f = dict(weights=w, sides={})
    for side, sgn in (('plusX', 1.0), ('minusX', -1.0)):
        i = int(np.argmax(sgn * E[:, 0])); cx = float(E[i, 0]); rows = {}
        for inward in (1, 2, 3, 4, 6, 8):
            x = cx - sgn * inward; yu = line(up, x); yl = line(lo, x); k = np.abs(T[:, 0] - x) <= 0.75
            r = dict(x=round(x, 1), upperEdgeY=round(yu, 2), lowerEdgeY=round(yl, 2), openingMm=round(yu - yl, 2), rowsPointsAtThatX=int(k.sum()))
            if k.any():
                tb, tt = float(T[k, 1].min()), float(T[k, 1].max())
                r.update(rowsLeastY=round(tb, 2), rowsGreatestY=round(tt, 2), rowsSpanBetweenTheEdgesMm=round(max(0.0, min(yu, tt) - max(yl, tb)), 2))
            else: r.update(rowsSpanBetweenTheEdgesMm=0.0)
            rows['%d mm inward' % inward] = r
        f['sides'][side] = dict(cornerPoint=int(edge[i]), cornerMm=[round(float(v), 1) for v in E[i]], cornerIsLower=bool(lower[i]), inward=rows)
    f['upperRowsXFromTo'] = [round(float(T[:, 0].min()), 1), round(float(T[:, 0].max()), 1)]
    out['faces'][fname] = f
print(json.dumps(out, indent=1)[:200])
if a.out: open(a.out, 'w').write(json.dumps(out, indent=1) + '\n')
