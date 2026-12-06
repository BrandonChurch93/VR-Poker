"""lower_row.py <vince-head.TIER.glb> <a face's weights json> [mouthLowerDown weights to try, e.g. 0.5,0.75,1.0]

Where the lower row's front teeth stand against the lower lip's rim (lead's B1568 (4): the lower mouth). A reading tool: it
moves nothing and writes no file. The head is posed with the weights (no bone turned: the head's own frame, mm). In each
8 mm column across the face from -24 to +40 (his left is +):
  - the upper row's lowest point, the lower row's highest point among its front 8 mm, and the gap between them;
  - the lower lip's rim: the highest skin point standing before the lower row's front and under the upper row's edge;
  - the lower row's top less the rim (over 0: the row's top shows over the lip from straight ahead; under 0: the lip hides it);
  - what each shape of the face gives the rim's point in y at its weight (who lifts the lip over the row).
Then the lower row's points behind the front 8 mm (its back teeth): how high they stand over the front teeth's tops.
"""
import json, sys
import numpy as np
import mouth_read as mr

g = mr.load(sys.argv[1]); w0 = json.load(open(sys.argv[2])); d = g["head"]; part = d["part"]
tries = [float(x) for x in sys.argv[3].split(",")] if len(sys.argv) > 3 else [None]


def rows(W):
    P = mr.posed(g, W) * 1000.0; ut = P[part == 1]; out = []
    for x0 in range(-24, 44, 8):
        col = abs(P[:, 0] - x0) < 4; a = ut[abs(ut[:, 0] - x0) < 4]; li = np.where((part == 2) & col)[0]
        if not len(a) or not len(li):
            continue
        front = li[P[li, 2] > P[li, 2].max() - 8]; ua = a[:, 1].min(); lb = P[front, 1].max(); zf = P[front, 2].max()
        si = np.where((part == 0) & col & (P[:, 2] > zf - 1) & (P[:, 1] < ua + 1) & (P[:, 1] > -150))[0]
        if not len(si):
            continue
        r = si[P[si, 1].argmax()]
        by = {k: round(float(v * g["acc"](d["targets"][d["names"].index(k)]["POSITION"])[r, 1]) * 1e3, 1) for k, v in W.items() if v and k in d["names"]}
        back = li[P[li, 2] <= P[li, 2].max() - 8]
        out.append({"xMm": x0, "upperRowsEdgeY": round(ua, 1), "lowerRowsTopY": round(lb, 1), "rowsGapMm": round(ua - lb, 1), "lipsRimY": round(float(P[r, 1]), 1),
                    "rowsTopOverTheRimMm": round(lb - float(P[r, 1]), 1), "rimsLiftByShapeMm": {k: v for k, v in by.items() if abs(v) >= 0.3},
                    "backTeethOverTheFrontTopsMm": round(float(P[back, 1].max() - lb), 1) if len(back) else None})
    return out


for t in tries:
    W = dict(w0)
    if t is not None:
        W["mouthLowerDownLeft"] = t; W["mouthLowerDownRight"] = t
    print(json.dumps({"mouthLowerDown": t if t is not None else [w0.get("mouthLowerDownLeft"), w0.get("mouthLowerDownRight")], "jawOpen": W.get("jawOpen"), "columns": rows(W)}))
