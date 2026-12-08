#!/usr/bin/env python3
"""lower_lip_marks.py <work of lip_crest_lit.sh on a pair> <out json>

The marks two readers named on the lower lip's trial alone (sheet m279, m2 and mo2, STATED there), counted in px at the
laugh's still from the seat's eye (13.3 degrees upright, 1280 by 720), both tiers, so that a step on them has a count
before and after. No bar is set here. The boxes are the readers' own, given by them in the sheet's cell (480 by 360, cut
from the still at x 400, y 330) and laid here in the still's px.

The opening is read as lower_lip_row.py reads it. In every column from 0.3 of the width left of the upper row's middle
to 0.3 right of it, the Lum is read from the row under the opening's lowest px downward over 0.3 of the width's rows.
(1) THE SECOND LINE, read from the lowest px of the mouth's own parts in the column (teeth, gums, tongue, the dark
inside; the lip's own pale inner rim is not counted into them, as the readers did not): a px is a dip px when it lies
within "dipToShare" of the width under that px and its Lum is "dipLum" or more under the greatest Lum of the rows
above it (from that px down) and under the greatest of the rows below it within "dipToShare" of the width. A column's
dip px are the second line's when the darkest of them lies "dipFromPx" rows or more down (the readers: 6 to 7 px); a
dip nearer is the seam of lip and teeth, which the placed pair and the copy carry too: counted apart.
(2) THE CREASES: a px of the lip's body (from "dipToShare" of the width under the end down to its column's darkest
row) is a kink px when the Lum two px left of it plus the Lum two px right of it less twice its own is "kinkLum" or
more in size: a line where the shade's slope breaks along the row.
(3) THE SHELF: in each column, between the lip's peak and the darkest row (as lower_lip_row.py finds them, on the
column smoothed over 3 rows), the longest run of rows whose Lum stays within "shelfShare" of the peak's Lum less the
darkest's (reader m2's rule, 9 %); a column is a shelf column when the run is over "shelfOverShare" of the width (the
copy's longest by m2: 0.020). IN THE FALL ALONE, beside it: the same run, but only over rows whose Lum has already
fallen "fallFromShare" of the peak's Lum less the darkest's under the peak, so that the lit peak's own level top, which
the copy's broad lit band has too, is not counted for a shelf.
(4) THE LUMP: in the lump's box, px whose Lum is "lumpLum" or more over the median Lum of the same row in the
"lumpBesidePx" columns left of the box.
Each count is written for the whole band of columns and for the readers' box. Writes "zero +changes" only when git
status is empty.
"""
import json, os, subprocess, sys
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import upper_lip_row as U
import lower_lip_row as R
K = {"columnsShareEachSide": 0.3, "rowsShareOfTheWidth": 0.3, "dipFromPx": 5, "dipToShare": 0.05, "dipLum": 10, "kinkLum": 6, "shelfShare": 0.09, "shelfOverShare": 0.021, "fallFromShare": 0.2, "lumpLum": 10, "lumpBesidePx": 12, "skipRows": 3,
     "boxesInTheStill": {"rough": {"theSecondLine": [531, 540, 556, 558], "theCreases": [510, 552, 583, 593], "theShelf": [460, 549, 531, 570]},
                         "film": {"theShelf": [450, 560, 601, 576], "theLump": [600, 542, 613, 555]}},
     "theReaders": "m2 and mo2 on m279, STATED: rough close, a second line 6 to 7 px under the opening's end over x 131 to 155 and creases that meet in a V at about (146, 239), each arm about 30 px; a shelf at x 60 to 130, y 219 to 239; film close, a near-level shelf of 10 rows at y 234 to 243 and a pale lump at about (200 to 212, 212 to 224)"}


def masks(work, tier):
    c = U.K["cut"]; P = np.asarray(Image.open("%s/paint/vince_%s_cam_laugh.png" % (work, tier)).convert("RGB")).astype(int)[c[1]:c[3], c[0]:c[2]]; r, g, b = P[..., 0], P[..., 1], P[..., 2]
    tint = (b - r > 16) & (b - g > 8); mag = (r > 150) & (b > 150) & (g < 110) & ~tint; red = (r - g > 110) & (r - b > 110) & ~mag; green = (g - r > 40) & (g - b > 60)   # as lower_lip_row.py's pair()
    yel = (r > 180) & (g > 170) & (b < 140); white = (r > 225) & (g > 205) & (b > 205) & (abs(g - b) < 12)
    op = red | green | mag | yel | white | tint; s = U.K["paintSkin"]; skin = (abs(r - s[0]) <= 6) & (abs(g - s[1]) <= 6) & (abs(b - s[2]) <= 6); full = op.copy()
    for x in np.nonzero(op.any(0))[0]:
        ys = np.nonzero(op[:, x])[0]
        for y0, y1 in zip(ys[:-1], ys[1:]):
            if y1 - y0 > 1 and not skin[y0 + 1:y1, x].any(): full[y0 + 1:y1, x] = True
    A = np.asarray(Image.open("%s/lit/vince_%s_cam_laugh.png" % (work, tier)).convert("RGB")).astype(float)[c[1]:c[3], c[0]:c[2]]
    return R.piece(full, red), red, U.lum(A), c, red | green | mag | yel | white


KEEP = None   # a print may set this to a dict to be handed each tier's runs by column (scratch/slide_try.py)


def tier(work, t, lum=None):
    op, row, L, c, own = masks(work, t)
    if lum is not None: L = lum   # a print's own picture of the same cut (scratch/slide_try.py)
    if op is None: return None
    cols = np.nonzero(op.any(0))[0]; w = len(cols); rc = np.nonzero(row.any(0))[0]; mid = int((rc.min() + rc.max()) // 2); n = int(round(K["rowsShareOfTheWidth"] * w)); h = int(round(K["columnsShareEachSide"] * w)); to = int(round(K["dipToShare"] * w))
    dip = np.zeros(L.shape, bool); seam = np.zeros(L.shape, bool); kink = np.zeros(L.shape, bool); shelf = {}; fall = {}; ends = {}
    for x in range(max(mid - h, 2), min(mid + h, L.shape[1] - 3) + 1):
        ys = np.nonzero(op[:, x])[0]
        if len(ys) == 0 or ys.max() + 1 + n > L.shape[0]: continue
        e = int(ys.max()) + 1; ends[x] = e; m = L[e:e + n, x]
        yo = np.nonzero(own[:e, x] & op[:e, x])[0]
        if len(yo):
            e2 = int(yo.max()) + 1; q = L[e2:e2 + n, x]; ks = [k for k in range(1, to + 1) if q[:k].max() - q[k] >= K["dipLum"] and q[k + 1:k + 1 + to].max() - q[k] >= K["dipLum"]]
            if ks: (dip if min(ks, key=lambda k: q[k]) >= K["dipFromPx"] else seam)[[e2 + k for k in ks], x] = True
        s = np.convolve(np.pad(m, 1, mode="edge"), np.ones(3) / 3, mode="valid"); d = K["skipRows"] + int(np.argmin(s[K["skipRows"]:])); p = int(np.argmax(s[:d + 1])); tol = K["shelfShare"] * (s[p] - s[d]); best = (0, p)
        for a in range(p, d + 1):
            b = a
            while b + 1 <= d and s[a:b + 2].max() - s[a:b + 2].min() <= tol: b += 1
            if b - a + 1 > best[0]: best = (b - a + 1, a)
        shelf[x] = (best[0], e + best[1])
        under = [a for a in range(p, d + 1) if s[a] <= s[p] - K["fallFromShare"] * (s[p] - s[d])]; f0 = under[0] if under else d + 1; bf = (0, f0)
        for a in range(f0, d + 1):
            b = a
            while b + 1 <= d and s[a:b + 2].max() - s[a:b + 2].min() <= tol: b += 1
            if b - a + 1 > bf[0]: bf = (b - a + 1, a)
        fall[x] = (bf[0], e + bf[1])
        for y in range(e + to, e + d + 1):
            if abs(L[y, x - 2] + L[y, x + 2] - 2 * L[y, x]) >= K["kinkLum"]: kink[y, x] = True
    if KEEP is not None: KEEP[t] = {"shelf": dict(shelf), "fall": dict(fall), "ends": dict(ends), "cut": c, "width": w}
    def inbox(mask, bx):
        if bx is None: return None
        x0, y0, x1, y1 = bx[0] - c[0], bx[1] - c[1], bx[2] - c[0], bx[3] - c[1]; sub = mask[max(y0, 0):y1, max(x0, 0):x1]
        return {"px": int(sub.sum()), "columns": int(sub.any(0).sum())}
    def shelves(bx, shelf=shelf):
        xs = [x for x in shelf if bx is None or (bx[0] - c[0] <= x < bx[2] - c[0])]; runs = np.array([shelf[x][0] for x in xs]); over = runs > K["shelfOverShare"] * w
        return {"columnsRead": len(xs), "shelfColumns": int(over.sum()), "longestRunPx": int(runs.max()) if len(xs) else None, "longestRunOverTheWidth": round(float(runs.max()) / w, 3) if len(xs) else None, "medianRunPx": float(np.median(runs)) if len(xs) else None,
                "rowsOverTheShelfBarSummed": int((runs[over] - int(K["shelfOverShare"] * w)).sum())}
    B = K["boxesInTheStill"].get(t, {}); out = {"widthPx": w, "middleColumnInTheStill": mid + c[0], "columnsRead": len(ends), "rowsRead": n,
           "theSecondLine": {"allColumns": inbox(dip, [c[0], c[1], c[2], c[3]]), "inTheReadersBox": inbox(dip, B.get("theSecondLine")), "theSeamNearerTheEnd": inbox(seam, [c[0], c[1], c[2], c[3]])},
           "theCreases": {"allColumns": inbox(kink, [c[0], c[1], c[2], c[3]]), "inTheReadersBox": inbox(kink, B.get("theCreases"))},
           "theShelf": {"allColumns": shelves(None), "inTheReadersBox": shelves(B["theShelf"]) if "theShelf" in B else None,
                        "inTheFallAlone": {"allColumns": shelves(None, fall), "inTheReadersBox": shelves(B["theShelf"], fall) if "theShelf" in B else None}}}
    if "theLump" in B:
        x0, y0, x1, y1 = [v - o for v, o in zip(B["theLump"], (c[0], c[1], c[0], c[1]))]; beside = np.median(L[y0:y1, x0 - K["lumpBesidePx"]:x0], 1)[:, None]; sub = L[y0:y1, x0:x1] - beside >= K["lumpLum"]
        out["theLump"] = {"px": int(sub.sum()), "columns": int(sub.any(0).sum()), "greatestOverTheSkinBeside": round(float((L[y0:y1, x0:x1] - beside).max()), 1)}
    return out


if __name__ == "__main__":
    work, outp = sys.argv[1:3]; git = lambda *a: subprocess.run(["git", "-C", HERE] + list(a), capture_output=True, text=True).stdout.strip()
    rec = {"what": __doc__.split("\n\n", 1)[1].replace("\n", " "), "commit": git("rev-parse", "HEAD"), "changes": "zero +changes" if not git("status", "--porcelain") else "+changes", "headMirrored": False, "reads": K, "tiers": {t: tier(work, t) for t in ("film", "rough")}}
    json.dump(rec, open(outp, "w"), indent=1)
    for t in ("film", "rough"): print("lower_lip_marks", t, json.dumps(rec["tiers"][t]))
