"""lower_row.py <vince-head.TIER.glb> <a face's weights json> [mouthLowerDown weights to try, e.g. 0.5,0.75,1.0]

Where the lower row's front teeth stand against the lower lip's rim (lead's B1568 (4): the lower mouth). A reading tool: it
moves nothing and writes no file. The head is posed with the weights (no bone turned: the head's own frame, mm). In each
8 mm column across the face from -24 to +40 (his left is +):
  - the upper row's edge and the lower row's top among its front 8 mm, and the gap between them, each read ON THE COLUMN'S
    MIDDLE (the row's triangles cut by the plane x = the column; before this they were the row's lowest and highest POINT
    in the 8 mm column, and on rough the column at -8 mm holds no point of a lower front tooth's top: the gap read 32.1 mm
    there against 14 to 15 beside it. That read is still printed as rowsGapByTheirPointsMm);
  - the lower lip's rim, read ON THE COLUMN'S MIDDLE: every triangle of the skin is cut by the plane x = the column, and of
    the cuts standing before the lower row's front and under the upper row's edge the highest is the rim (before this it was
    the highest skin POINT in the 8 mm column, which on a tier with few points on the lip is a point off the lip's edge;
    that read is still printed as lipsRimByTheHighestPointY);
  - the lower row's top less the rim (over 0: the row's top shows over the lip from straight ahead; under 0: the lip hides it);
  - what each shape of the face gives the rim in y at its weight, there on the cut edge (who lifts the lip over the row).
Then the lower row's points behind the front 8 mm (its back teeth): how high they stand over the front teeth's tops.
"""
import json, sys
import numpy as np
import mouth_read as mr

g = mr.load(sys.argv[1]); w0 = json.load(open(sys.argv[2])); d = g["head"]; part = d["part"]
tries = [float(x) for x in sys.argv[3].split(",")] if len(sys.argv) > 3 else [None]


T = d["T"]; skinT = T[(part[T] == 0).all(1)]; upT = T[(part[T] == 1).all(1)]; lowT = T[(part[T] == 2).all(1)]


def cut(P, tris, x0):
    """where the triangles cross the plane x = x0: the points on their edges there, and each one's edge (its two points, how far along)"""
    Q = []; IA = []; IB = []; TT = []
    for a, b in ((0, 1), (1, 2), (2, 0)):
        ia = tris[:, a]; ib = tris[:, b]; m = (P[ia, 0] - x0) * (P[ib, 0] - x0) <= 0; ia = ia[m]; ib = ib[m]
        dx = P[ib, 0] - P[ia, 0]; t = np.where(abs(dx) < 1e-9, 0.5, (x0 - P[ia, 0]) / np.where(abs(dx) < 1e-9, 1.0, dx))
        Q.append(P[ia] + t[:, None] * (P[ib] - P[ia])); IA.append(ia); IB.append(ib); TT.append(t)
    return np.vstack(Q), np.concatenate(IA), np.concatenate(IB), np.concatenate(TT)


def rows(W):
    P = mr.posed(g, W) * 1000.0; ut = P[part == 1]; out = []
    for x0 in range(-24, 44, 8):
        col = abs(P[:, 0] - x0) < 4; a = ut[abs(ut[:, 0] - x0) < 4]; li = np.where((part == 2) & col)[0]
        if not len(a) or not len(li):
            continue
        front = li[P[li, 2] > P[li, 2].max() - 8]; uap = a[:, 1].min(); lbp = P[front, 1].max()
        qu = cut(P, upT, x0)[0]; ql = cut(P, lowT, x0)[0]
        if not len(qu) or not len(ql):
            continue
        zf = ql[:, 2].max(); ua = float(qu[:, 1].min()); lb = float(ql[ql[:, 2] > zf - 8][:, 1].max())
        si = np.where((part == 0) & col & (P[:, 2] > zf - 1) & (P[:, 1] < ua + 1) & (P[:, 1] > -150))[0]
        q, qa, qb, qt = cut(P, skinT, x0); ok = np.where((q[:, 2] > zf - 1) & (q[:, 1] < ua + 1) & (q[:, 1] > -150))[0]
        if not len(ok):
            continue
        jj = ok[q[ok, 1].argmax()]; best = (float(q[jj, 1]), int(qa[jj]), int(qb[jj]), float(qt[jj]))
        ry, ia, ib, t = best; rp = float(P[si, 1].max()) if len(si) else None

        def lift(k):
            D = g["acc"](d["targets"][d["names"].index(k)]["POSITION"]); return float((1 - t) * D[ia, 1] + t * D[ib, 1])
        by = {k: round(v * lift(k) * 1e3, 1) for k, v in W.items() if v and k in d["names"]}
        back = li[P[li, 2] <= P[li, 2].max() - 8]
        out.append({"xMm": x0, "upperRowsEdgeY": round(ua, 1), "lowerRowsTopY": round(lb, 1), "rowsGapMm": round(ua - lb, 1), "lipsRimY": round(ry, 1),
                    "rowsTopOverTheRimMm": round(lb - ry, 1), "lipsRimByTheHighestPointY": round(rp, 1) if rp is not None else None, "rowsGapByTheirPointsMm": round(float(uap - lbp), 1), "skinPointsTakenInThe8MmColumn": int(len(si)), "rimsLiftByShapeMm": {k: v for k, v in by.items() if abs(v) >= 0.3},
                    "backTeethOverTheFrontTopsMm": round(float(P[back, 1].max() - lb), 1) if len(back) else None})
    return out


for t in tries:
    W = dict(w0)
    if t is not None:
        W["mouthLowerDownLeft"] = t; W["mouthLowerDownRight"] = t
    print(json.dumps({"mouthLowerDown": t if t is not None else [w0.get("mouthLowerDownLeft"), w0.get("mouthLowerDownRight")], "jawOpen": W.get("jawOpen"), "columns": rows(W)}))
