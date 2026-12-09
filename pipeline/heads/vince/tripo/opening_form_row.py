#!/usr/bin/env python3
"""opening_form_row.py (lead's B4122 (2)): the form of the dark in the mouth's opening at the laugh's still against the copy's.
   python3 opening_form_row.py <work of lip_crest_lit.sh on a pair (lit/ and paint/)> <the copy of F2's laughing face, png> <out json>

Reader rq3 on sheet m290 (STATED there): H, the height from the opening's top down to the lower end of the dark
(Lum = 0.2126 R + 0.7152 G + 0.0722 B under 40), is on the copy tallest at 0.23 of the dark's width from its left end
and there 1.41 times H at the middle; in all eight cells that share was 0.73 to 0.86 and the tallest column lay at or
right of the middle. On the copy "under the dark stand a lit tongue and a row of lower teeth; they are not in H".
The bar is the lead's (B4122 (2)): H at the left quarter over H at the middle at least theBarAtLeast, both tiers; "met"
is written per tier and the tool ends with 1 where a tier is under it.

The reading, the same on the copy and on both tiers' lit stills (the seat's eye, 13.3 degrees upright, 1280 by 720):
the opening is read as opening_row.py reads it (on the copy the teeth and the dark inside copyMouthBox, on a tier the
px of the mouth's own parts by the pair's paint; the one piece that holds the upper row). The dark is the largest one
piece of px under darkUnderLum inside it; W is that piece's width in columns; H in a column is from the opening's
topmost px there to the dark piece's lowest px there. Written: the median of H over the columns from
leftQuarter[0] to leftQuarter[1] of W, the same over middle[0] to middle[1], their share (the row), the tallest
column's place, and H over W at each tenth of W. Beside it, so that a reader can tell the lips' outline from what
stands lit inside it: the outline's own share (a column's height from the opening's topmost to its lowest px, the
same two places, with the columns and the top and lowest rows where it was read, in the px of the picture read: the
copy's own, or the still's cut, which starts at upper_lip_row.py's cut's x0, y0 of the still; on the copy the outline is opening_row.py's reading, teeth and px under its copyDarkUnderLum, which
holds the lit tongue and the lower teeth between them), and on the tiers which parts' px stand in the column at the left quarter and at the middle (rows
under the opening's top, median Lum), the px of the lower teeth in sight and the tongue's px with their median Lum.
The copy is seen from the front and the still from the seat, 17.8 degrees to one side (opening_row.py says so too).

WHOSE THE ROW IS (lead's B4139 (2), as traced on the placed pair at c205415c, scratch/opening_form_points.py): the
lips' outline does not make the difference at the middle (its own share: the copy 0.91, film 0.85, rough 0.77); the
copy has a lit tongue and the lower row filling the lower half of the opening where the tiers are dark down to the
lower lip. The tongue's place and the lower row's place are the first mouth's; the tongue's shade is the light's; the
0.2 of mouthLowerDown at the laugh is the faces'. The head's builder draws no trial for this row; his of it is the
rough's outline at the left quarter (0.77 against film's 0.85).
Writes "zero +changes" only when git status is empty.
"""
import json, os, subprocess, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image
from scipy.ndimage import label
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import upper_lip_row as U, opening_row as O
K = {"darkUnderLum": 40, "leftQuarter": [0.20, 0.26], "middle": [0.47, 0.53], "theBarAtLeast": 1.2, "theReaderOnM290": {"theCopy": 1.41, "theCells": [0.73, 0.86], "by": "rq3, STATED"}}


def lum(A): return 0.2126 * A[..., 0] + 0.7152 * A[..., 1] + 0.0722 * A[..., 2]


def piece(op, row):
    lab, _ = label(op); ids = lab[row & op]; return None if len(ids) == 0 else lab == np.bincount(ids).argmax()


def read(pc, dark, whole=None):
    """pc: the opening's piece; dark: px under darkUnderLum (any place); whole: the piece the outline is read on (pc if None)."""
    whole = pc if whole is None else whole; dk = dark & pc; lab, n = label(dk)
    if n == 0: return None
    big = lab == (np.bincount(lab[dk]).argmax()); cols = np.nonzero(big.any(0))[0]; xs = np.arange(cols.min(), cols.max() + 1); w = len(xs)
    H = np.zeros(w); Ho = np.zeros(w)
    for i, x in enumerate(xs):
        yb = np.nonzero(big[:, x])[0]; yt = np.nonzero(pc[:, x])[0]; yo = np.nonzero(whole[:, x])[0]
        if len(yo): Ho[i] = yo.max() - yo.min() + 1
        if len(yb) and len(yt): H[i] = yb.max() - yt.min() + 1
    T = np.full(w, np.nan); Bo = np.full(w, np.nan)
    for i, x in enumerate(xs):
        yo = np.nonzero(whole[:, x])[0]
        if len(yo): T[i] = yo.min(); Bo[i] = yo.max()
    at = lambda v, s: float(np.nanmedian(v[int(round(s[0] * (w - 1))):int(round(s[1] * (w - 1))) + 1])); a, m = at(H, K["leftQuarter"]), at(H, K["middle"]); ao, mo = at(Ho, K["leftQuarter"]), at(Ho, K["middle"])
    ten = lambda v: [round(at(v, [s / 10 - 0.03, s / 10 + 0.03]) / w, 3) for s in range(1, 10)]
    return {"theDarkPiecePx": int(big.sum()), "widthPx": w, "hAtTheLeftQuarterPx": a, "hAtTheMiddlePx": m, "leftQuarterOverMiddle": None if m == 0 else round(a / m, 3), "tallestPx": int(H.max()), "tallestAtShareOfTheWidth": round(float(np.argmax(H)) / (w - 1), 3), "hOverTheWidthAtEachTenth": ten(H),
            "theOutline": {"heightAtTheLeftQuarterPx": ao, "heightAtTheMiddlePx": mo, "leftQuarterOverMiddle": None if mo == 0 else round(ao / mo, 3), "heightOverTheWidthAtEachTenth": ten(Ho),
                           "inThePictureItWasReadOn": {k: {"columns": [int(xs[int(round(K[k][0] * (w - 1)))]), int(xs[int(round(K[k][1] * (w - 1)))])], "topRow": at(T, K[k]), "lowestRow": at(Bo, K[k])} for k in ("leftQuarter", "middle")}}, "_xs": xs}


def copy(png):
    A = np.asarray(Image.open(png).convert("RGB")).astype(float); x0, y0, x1, y1 = O.K["copyMouthBox"]; r, b = A[..., 0], A[..., 2]; L = lum(A)
    teeth = (r - b < U.K["teethRedLessBlueUnder"]) & (A.min(-1) > U.K["teethLeastOver"]); op = np.zeros(teeth.shape, bool); op[y0:y1, x0:x1] = (teeth | (L < K["darkUnderLum"]))[y0:y1, x0:x1]
    u0, v0, u1, v1 = U.K["copyUpperRowBox"]; row = np.zeros(teeth.shape, bool); row[v0:v1, u0:u1] = teeth[v0:v1, u0:u1]; pc = piece(op, row)
    w0 = np.zeros(teeth.shape, bool); w0[y0:y1, x0:x1] = (teeth | (U.lum(A) < O.K["copyDarkUnderLum"]))[y0:y1, x0:x1]   # the outline: opening_row.py's own reading of the copy, the lit tongue and the lower teeth inside it
    out = None if pc is None else read(pc, L < K["darkUnderLum"], piece(w0, row))
    if out: out.pop("_xs")
    return out


def pair(work, tier):
    c = U.K["cut"]; P = np.asarray(Image.open("%s/paint/vince_%s_cam_laugh.png" % (work, tier)).convert("RGB")).astype(int)[c[1]:c[3], c[0]:c[2]]; r, g, b = P[..., 0], P[..., 1], P[..., 2]
    tint = (b - r > 16) & (b - g > 8); mag = (r > 150) & (b > 150) & (g < 110) & ~tint; red = (r - g > 110) & (r - b > 110) & ~mag; green = (g - r > 40) & (g - b > 60)
    yel = (r > 180) & (g > 170) & (b < 140); white = (r > 225) & (g > 205) & (b > 205) & (abs(g - b) < 12)
    op = red | green | mag | yel | white | tint; s = U.K["paintSkin"]; skin = (abs(r - s[0]) <= 6) & (abs(g - s[1]) <= 6) & (abs(b - s[2]) <= 6); full = op.copy()
    for x in np.nonzero(op.any(0))[0]:                                          # the blend px, as opening_row.py takes them in
        ys = np.nonzero(op[:, x])[0]
        for a0, a1 in zip(ys[:-1], ys[1:]):
            if a1 - a0 > 1 and not skin[a0 + 1:a1, x].any(): full[a0 + 1:a1, x] = True
    pc = piece(full, red)
    if pc is None: return None
    L = lum(np.asarray(Image.open("%s/lit/vince_%s_cam_laugh.png" % (work, tier)).convert("RGB")).astype(float)[c[1]:c[3], c[0]:c[2]]); out = read(pc, L < K["darkUnderLum"])
    if out is None: return None
    xs = out.pop("_xs"); w = len(xs); names = [("upperTeeth", red), ("lowerTeeth", green), ("tongue", yel), ("gums", mag), ("lining", white), ("skinBehindTheLine", tint)]; out["byPart"] = {}
    for key in ("leftQuarter", "middle"):
        cs = xs[int(round(K[key][0] * (w - 1))):int(round(K[key][1] * (w - 1))) + 1]; rows = np.nonzero(pc[:, cs].any(1))[0]; d = {}
        for nm, m in names:
            sel = np.zeros(pc.shape, bool); sel[:, cs] = (m & pc)[:, cs]
            if sel.any(): ys = np.nonzero(sel.any(1))[0]; d[nm] = {"pxAColumn": round(float(sel.sum()) / len(cs), 1), "rowsUnderTheTop": [int(ys.min() - rows.min()), int(ys.max() - rows.min())], "lumMedian": round(float(np.median(L[sel])), 1)}
        out["byPart"][key] = d
    t = yel & pc; out["lowerTeethPxInSight"] = int((green & pc).sum()); out["tonguePxInSight"] = int(t.sum()); out["tongueLumMedian"] = round(float(np.median(L[t])), 1) if t.any() else None; out["tonguePxNotDark"] = int((L[t] >= K["darkUnderLum"]).sum())
    return out


if __name__ == "__main__":
    work, png, outp = sys.argv[1:4]; git = lambda *a: subprocess.run(["git", "-C", HERE] + list(a), capture_output=True, text=True).stdout.strip()
    rec = {"what": __doc__.split("\n\n", 1)[1].replace("\n", " "), "commit": git("rev-parse", "HEAD"), "changes": "zero +changes" if not git("status", "--porcelain") else "+changes", "headMirrored": False, "reads": K, "theCopy": copy(png), "tiers": {t: pair(work, t) for t in ("film", "rough")}}
    bar = K["theBarAtLeast"]; rec["met"] = {t: bool(rec["tiers"][t] is not None and rec["tiers"][t]["leftQuarterOverMiddle"] is not None and rec["tiers"][t]["hAtTheLeftQuarterPx"] >= bar * rec["tiers"][t]["hAtTheMiddlePx"]) for t in ("film", "rough")}
    rec["theBarIsReadOn"] = "the two medians in px as they stand, not on the share rounded to three places"
    json.dump(rec, open(outp, "w"), indent=1)
    for k in ("film", "rough"):
        v = rec["tiers"][k]; print("opening_form_row", k, "MET" if rec["met"][k] else "NOT MET", "at least %s" % bar, json.dumps({a: b for a, b in (v or {}).items() if a != "byPart"}))
        for q in ("leftQuarter", "middle"): print("   ", k, q, json.dumps((v or {}).get("byPart", {}).get(q)))
    print("opening_form_row the copy", json.dumps(rec["theCopy"]))
    sys.exit(0 if all(rec["met"].values()) else 1)
