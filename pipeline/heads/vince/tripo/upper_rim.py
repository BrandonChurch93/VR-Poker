"""The upper lip's rim across the face in a face (lead's B1568 (4): "the upper lip is straight"). No picture, no camera.

  python3 upper_rim.py <head glb> <fit_head.py's laid_<tier>.npz> <weights json> [columns in mm, comma separated]

In the head's own frame, in columns 8 mm wide across the face (his left is +): the rim is the lowest point of the upper
lip's showing skin (fold_px.py's kind 1) that stands within 3 mm of the upper row's front or before it; beside it the
upper row's top (its highest point there, where the gums begin), its low edge, and the lowest point of the fold behind
the lip (kind 4). Printed as one line of json: the columns, and how far the rim at 32 and at 40 mm either side stands
over the rim at the middle, in mm and as a share of the stretch between the two columns.
"""
import json, sys
import numpy as np
sys.dont_write_bytecode = True
sys.path.insert(0, __import__("os").path.dirname(__import__("os").path.abspath(__file__)))
import mouth_read as mr, fold_px as fp

glb, laid, wj = sys.argv[1:4]
cols = [float(v) for v in sys.argv[4].split(",")] if len(sys.argv) > 4 else [-40, -32, -24, -16, -8, 0, 8, 16, 24, 32, 40]
h, k = fp.kinds(glb, laid); g = mr.load(glb); w = json.load(open(wj)); P = mr.posed(g, w) * 1e3; R = h["P"] * 1e3
out = []; rim = {}
for x0 in cols:
    c = np.abs(P[:, 0] - x0) < 4
    ul = np.where(c & (k == 1))[0]; ut = np.where(c & (k == 6))[0]; uf = np.where(c & (k == 4))[0]
    if not len(ul) or not len(ut):
        out.append({"xMm": x0, "notRead": "no upper lip or no upper row in this column"}); continue
    ul = ul[P[ul, 2] > P[ut, 2].max() - 3]
    if not len(ul):
        out.append({"xMm": x0, "notRead": "no lip before the row in this column"}); continue
    r = ul[P[ul, 1].argmin()]; rim[x0] = float(P[r, 1])
    out.append({"xMm": x0, "rimYMm": round(float(P[r, 1]), 2), "rimAtRestYMm": round(float(R[r, 1]), 2), "rimRoseMm": round(float(P[r, 1] - R[r, 1]), 2),
                "upperRowsTopYMm": round(float(P[ut, 1].max()), 2), "upperRowsLowEdgeYMm": round(float(P[ut, 1].min()), 2),
                "rimOverTheRowsTopMm": round(float(P[r, 1] - P[ut, 1].max()), 2), "rimBeforeTheRowsFrontMm": round(float(P[r, 2] - P[ut, 2].max()), 2),
                "foldsLowestOverTheRimMm": round(float(P[uf, 1].min() - P[r, 1]), 2) if len(uf) else None})
arc = {}
for a in (32.0, 40.0):
    if a in rim and -a in rim and 0.0 in rim:
        up = 0.5 * (rim[a] + rim[-a]) - rim[0.0]; arc[f"at{int(a)}"] = {"overTheMiddleMm": round(up, 2), "asAShareOfTheStretchBetweenTheTwoColumns": round(up / (2 * a), 4)}
print(json.dumps({"columns": out, "theRimEitherSideOverItsMiddle": arc}))
