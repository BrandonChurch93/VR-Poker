#!/usr/bin/env python3
"""lower_lip_row.py <work of lip_crest_lit.sh on a pair> <the copy of F2's laughing face, png> <out json>

The lower lip's height at the laugh's still against the copy's, as the readers of the laugh's sheet read it (ka7 on m265,
(e): "from the opening's lower end to the darkest row under the lip (5 columns); also to the row where Lum falls halfway
from the lip's peak to that darkest row", over the mouth's width; STATED there: the cells 0.067 to 0.098 of the width,
the copy 0.143). No bar is set here: the row is read, the copy's beside it, and their ratio.

On the pair's paint (the seat's eye, 13.3 degrees upright, 1280 by 720), both tiers: the opening is read as opening_row.py
reads it (the mouth's own parts and the skin behind the line, the blend px between them taken in, the one piece that
holds the upper row); the width is its count of columns; the middle is the middle column of the upper row. In the lit
still, in the columns middle - 2 to middle + 2: from the row under the opening's lowest px in each column, the Lum of
"rowsShareOfTheWidth" of the width's rows downward, the columns laid top to top and averaged, smoothed over 3 rows. The
darkest row is the least of them after the first "skipRows" (the rim's own edge); the lip's peak is the greatest between
the top and the darkest; the half fall is the first row after the peak at or under the middle between the two. Written:
the three in px, the darkest and the half fall over the width, the Lum at the peak and at the darkest, and the still's
green over red at the peak (the lip's red against the skin's: the paint is not this row's to change). On the copy the
same, the opening read as opening_row.py reads the copy (teeth and dark inside copyMouthBox). The copy is seen from
the front and the still from the seat, 17.8 degrees to one side (the widths differ by cos 17.8 degrees = 0.952).
Writes "zero +changes" only when git status is empty.
"""
import json, os, subprocess, sys
import numpy as np
from PIL import Image
from scipy.ndimage import label
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import upper_lip_row as U
import opening_row as O
K = {"columnsEachSideOfTheMiddle": 2, "rowsShareOfTheWidth": 0.3, "skipRows": 3, "theReadersOnM265": {"cellsOverTheWidth": [0.067, 0.098], "theCopyOverTheWidth": 0.143, "by": "ka7, STATED"}}


def piece(op, row):
    lab, _ = label(op); ids = lab[row & op]
    return None if len(ids) == 0 else lab == np.bincount(ids).argmax()


def read(op, row, A):
    op = piece(op, row)
    if op is None: return None
    cols = np.nonzero(op.any(0))[0]; w = len(cols); rc = np.nonzero(row.any(0))[0]; mid = int((rc.min() + rc.max()) // 2); n = int(round(K["rowsShareOfTheWidth"] * w)); L = U.lum(A); strips = []; cs = []
    for x in range(mid - K["columnsEachSideOfTheMiddle"], mid + K["columnsEachSideOfTheMiddle"] + 1):
        ys = np.nonzero(op[:, x])[0]
        if len(ys) == 0 or ys.max() + 1 + n > L.shape[0]: continue
        strips.append(L[ys.max() + 1:ys.max() + 1 + n, x]); cs.append(A[ys.max() + 1:ys.max() + 1 + n, x])
    if not strips: return None
    m = np.mean(strips, 0); m = np.convolve(np.pad(m, 1, mode="edge"), np.ones(3) / 3, mode="valid"); c = np.mean(cs, 0); s = K["skipRows"]
    d = s + int(np.argmin(m[s:])); p = int(np.argmax(m[:d + 1])); half = (m[p] + m[d]) / 2; h = p + int(np.argmax(m[p:d + 1] <= half))
    return {"widthPx": w, "middleColumn": mid, "columnsRead": len(strips), "rowsRead": n, "toTheDarkestRowPx": d, "toTheHalfFallPx": h, "theLipsPeakAtPx": p, "toTheDarkestRowOverTheWidth": round(d / w, 3), "toTheHalfFallOverTheWidth": round(h / w, 3),
            "lumAtThePeak": round(float(m[p]), 1), "lumAtTheDarkest": round(float(m[d]), 1), "theDarkestIsTheLastRowRead": bool(d == n - 1), "greenOverRedAtThePeak": round(float(c[p, 1] / max(c[p, 0], 1)), 3), "lumByRow": [round(float(v), 1) for v in m]}


def pair(work, tier):
    c = U.K["cut"]; P = np.asarray(Image.open("%s/paint/vince_%s_cam_laugh.png" % (work, tier)).convert("RGB")).astype(int)[c[1]:c[3], c[0]:c[2]]; r, g, b = P[..., 0], P[..., 1], P[..., 2]
    tint = (b - r > 16) & (b - g > 8); mag = (r > 150) & (b > 150) & (g < 110) & ~tint; red = (r - g > 110) & (r - b > 110) & ~mag; green = (g - r > 40) & (g - b > 60)   # as opening_row.py's pair()
    yel = (r > 180) & (g > 170) & (b < 140); white = (r > 225) & (g > 205) & (b > 205) & (abs(g - b) < 12)
    op = red | green | mag | yel | white | tint; s = U.K["paintSkin"]; skin = (abs(r - s[0]) <= 6) & (abs(g - s[1]) <= 6) & (abs(b - s[2]) <= 6); full = op.copy()
    for x in np.nonzero(op.any(0))[0]:
        ys = np.nonzero(op[:, x])[0]
        for y0, y1 in zip(ys[:-1], ys[1:]):
            if y1 - y0 > 1 and not skin[y0 + 1:y1, x].any(): full[y0 + 1:y1, x] = True
    A = np.asarray(Image.open("%s/lit/vince_%s_cam_laugh.png" % (work, tier)).convert("RGB")).astype(float)[c[1]:c[3], c[0]:c[2]]
    return read(full, red, A)


def copy(png):
    A = np.asarray(Image.open(png).convert("RGB")).astype(float); x0, y0, x1, y1 = O.K["copyMouthBox"]; r, b = A[..., 0], A[..., 2]
    teeth = (r - b < U.K["teethRedLessBlueUnder"]) & (A.min(-1) > U.K["teethLeastOver"]); op = np.zeros(teeth.shape, bool); op[y0:y1, x0:x1] = (teeth | (U.lum(A) < O.K["copyDarkUnderLum"]))[y0:y1, x0:x1]
    u0, v0, u1, v1 = U.K["copyUpperRowBox"]; row = np.zeros(teeth.shape, bool); row[v0:v1, u0:u1] = teeth[v0:v1, u0:u1]
    return read(op, row, A)


if __name__ == "__main__":
    work, png, outp = sys.argv[1:4]; git = lambda *a: subprocess.run(["git", "-C", HERE] + list(a), capture_output=True, text=True).stdout.strip()
    rec = {"what": __doc__.split("\n\n", 1)[1].replace("\n", " "), "commit": git("rev-parse", "HEAD"), "changes": "zero +changes" if not git("status", "--porcelain") else "+changes", "headMirrored": False, "reads": K, "theCopy": copy(png), "tiers": {t: pair(work, t) for t in ("film", "rough")}}
    cp = rec["theCopy"]
    rec["againstTheCopy"] = {t: None if rec["tiers"][t] is None or cp is None else {"toTheDarkestRow": round(rec["tiers"][t]["toTheDarkestRowOverTheWidth"] / cp["toTheDarkestRowOverTheWidth"], 3), "toTheHalfFall": round(rec["tiers"][t]["toTheHalfFallOverTheWidth"] / cp["toTheHalfFallOverTheWidth"], 3)} for t in ("film", "rough")}
    json.dump(rec, open(outp, "w"), indent=1)
    for k in ("film", "rough"): print("lower_lip_row", k, json.dumps({a: b for a, b in (rec["tiers"][k] or {}).items() if a != "lumByRow"}), "against the copy", json.dumps(rec["againstTheCopy"][k]))
    print("lower_lip_row the copy", json.dumps({a: b for a, b in (cp or {}).items() if a != "lumByRow"}))
