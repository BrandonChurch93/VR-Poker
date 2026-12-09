"""The upper lip's rim across the face in a face (lead's B1568 (4): "the upper lip is straight"). No picture, no camera.

  python3 upper_rim.py <head glb> <fit_head.py's laid_<tier>.npz> <weights json> [columns in mm, comma separated]

In the head's own frame, at columns across the face (his left is +): the rim is where the upper lip's surface stands
lowest ON THE COLUMN'S MIDDLE: every triangle of the lip (all three points the lip's showing skin or its fold behind it,
fold_px.py's kinds 1 and 4, one at least showing) is cut by the plane x = the column, and of the cuts that stand within
3 mm of the upper row's front or before it the lowest is the rim. So the rim is read on the surface and not at a point:
a tier with few points on the lip is read as one with many. (Before this the rim was the lowest POINT of the lip's showing
skin in a column 8 mm wide; rough's lip has 68 showing points, 3 to 7 a column, and in a column with none on the lip's
edge the read was a point up the lip's face. That read is still printed, as rimByTheLowestPointYMm, and the arc from it
as theRimEitherSideOverItsMiddleByTheLowestPoint, so the two can be laid side by side.)
Beside it the upper row's top (its highest point in the 8 mm column, where the gums begin), its low edge, and the lowest
cut of the fold behind the lip. Printed as one line of json: the columns, and how far the rim at 32 and at 40 mm either
side stands over the rim at the middle, in mm and as a share of the stretch between the two columns.
"""
import json, sys
import numpy as np
sys.dont_write_bytecode = True
sys.path.insert(0, __import__("os").path.dirname(__import__("os").path.abspath(__file__)))
import mouth_read as mr, fold_px as fp

glb, laid, wj = sys.argv[1:4]
cols = [float(v) for v in sys.argv[4].split(",")] if len(sys.argv) > 4 else [-40, -32, -24, -16, -8, 0, 8, 16, 24, 32, 40]
h, k = fp.kinds(glb, laid); g = mr.load(glb); w = json.load(open(wj)); P = mr.posed(g, w) * 1e3
T = h["T"]; lipT = T[np.isin(k[T], (1, 4)).all(1) & (k[T] == 1).any(1)]; foldT = T[(k[T] == 4).all(1)]


def cuts(tris, x0):
    """where the triangles cross the plane x = x0: the points (y, z) on their edges there"""
    pts = []
    for a, b in ((0, 1), (1, 2), (2, 0)):
        A = P[tris[:, a]]; B = P[tris[:, b]]; m = (A[:, 0] - x0) * (B[:, 0] - x0) <= 0; A = A[m]; B = B[m]
        d = B[:, 0] - A[:, 0]; t = np.where(np.abs(d) < 1e-9, 0.5, (x0 - A[:, 0]) / np.where(np.abs(d) < 1e-9, 1.0, d))
        pts.append(A[:, 1:] + t[:, None] * (B[:, 1:] - A[:, 1:]))
    return np.vstack(pts) if pts else np.zeros((0, 2))


out = []; rim = {}; rimp = {}
for x0 in cols:
    c = np.abs(P[:, 0] - x0) < 4
    ul = np.where(c & (k == 1))[0]; ut = np.where(c & (k == 6))[0]
    if not len(ut):
        out.append({"xMm": x0, "notRead": "no upper row in this column"}); continue
    zf = P[ut, 2].max(); q = cuts(lipT, x0); q = q[q[:, 1] > zf - 3]
    if not len(q):
        out.append({"xMm": x0, "notRead": "no lip before the row on this column's middle"}); continue
    y = float(q[:, 0].min()); z = float(q[q[:, 0].argmin(), 1]); rim[x0] = y; fq = cuts(foldT, x0)
    o = {"xMm": x0, "rimYMm": round(y, 2), "upperRowsTopYMm": round(float(P[ut, 1].max()), 2), "upperRowsLowEdgeYMm": round(float(P[ut, 1].min()), 2),
         "rimOverTheRowsTopMm": round(y - float(P[ut, 1].max()), 2), "rimBeforeTheRowsFrontMm": round(z - float(zf), 2),
         "foldsLowestOverTheRimMm": round(float(fq[:, 0].min()) - y, 2) if len(fq) else None, "lipsShowingPointsInThe8MmColumn": int(len(ul))}
    ul = ul[P[ul, 2] > zf - 3]
    if len(ul):
        r = ul[P[ul, 1].argmin()]; rimp[x0] = float(P[r, 1]); o["rimByTheLowestPointYMm"] = round(float(P[r, 1]), 2); o["thatPointOverTheRimMm"] = round(float(P[r, 1]) - y, 2)
    out.append(o)


def arcs(rim):
    arc = {}
    for a in (32.0, 40.0):
        if a in rim and -a in rim and 0.0 in rim:
            up = 0.5 * (rim[a] + rim[-a]) - rim[0.0]; arc[f"at{int(a)}"] = {"overTheMiddleMm": round(up, 2), "asAShareOfTheStretchBetweenTheTwoColumns": round(up / (2 * a), 4)}
    return arc


print(json.dumps({"columns": out, "theRimEitherSideOverItsMiddle": arcs(rim), "theRimEitherSideOverItsMiddleByTheLowestPoint": arcs(rimp)}))
