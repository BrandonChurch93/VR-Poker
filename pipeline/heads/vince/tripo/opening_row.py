#!/usr/bin/env python3
"""opening_row.py <work of lip_crest_lit.sh on a pair> <the copy of F2's laughing face, png> <out json>

The mouth's opening at the laugh's still against the copy's (lead's B3337 (1): what a trial does at the laugh's own
weights, the opening's height against F2's). The bar is the lead's (B3798 (2)): the height at the middle over the
width, at the laugh's peak, inside theBarHeightAtTheMiddleOverTheWidth on both tiers; "met" is written per tier and the
tool ends with 1 where a tier is outside. The laugh's weights are not this tool's to set: the still it reads is the one
lip_crest_lit.sh draws on the game's tree it is given, and that tree's commit stands in that still's own record.

On the pair's paint (the seat's eye, 13.3 degrees upright, 1280 by 720), both tiers: the opening is the px of the mouth's
own parts and of the skin behind the line (the paint's colours for the upper row, the lower row, tongue, gums, lining,
and blue). Its width is the count of columns that hold such px; its height in a column is from the topmost to the
lowest such px; written: the greatest height, the height at the middle column of the upper row, and each as a share of
the width. THE BLEND PX: where one triangle of the mouth's inside has corners of two parts the paint mixes their two
colours across it, and such px are none of the colours above (on the rough tier a band of them 34 px tall lies between
the tongue and the lower row at the middle column and cut the opening in two there: read without them the height at
the middle was 41 px where the opening stands 84 px tall). So a px that lies in its column between two px of the
opening, with no px of the skin before the line (paintSkin, give 6) between those two, is the opening's too; how many
such px were taken in, and the height at the middle without them, are written beside. On the copy there is no paint: inside copyMouthBox the opening's px are the teeth (red less blue under
teethRedLessBlueUnder, least of the three over teethLeastOver) and the dark (Lum under copyDarkUnderLum); the tongue
between them needs no reading, since a column's height runs from its topmost to its lowest such px. On both, the opening is the one piece of such px that holds the upper row (the stick and stray px are left out). The copy is seen
from the front and the still from the seat, 17.8 degrees to one side: the widths are not alike by that much (cos 17.8
degrees = 0.952), written beside. Writes "zero +changes" only when git status is empty.
"""
import json, os, subprocess, sys
import numpy as np
from PIL import Image
from scipy.ndimage import label
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import upper_lip_row as U
K = {"copyMouthBox": [500, 525, 705, 612], "copyDarkUnderLum": 90, "theSeatStandsToOneSideDeg": 17.8, "theBarHeightAtTheMiddleOverTheWidth": [0.23, 0.29]}


def read(op, row):
    lab, _ = label(op); ids = lab[row & op]
    if len(ids) == 0: return None
    op = lab == np.bincount(ids).argmax()                                       # the one piece that holds the upper row (the stick and stray px left out)
    cols = np.nonzero(op.any(0))[0]
    if len(cols) == 0: return None
    hs = {int(x): int(np.nonzero(op[:, x])[0].max() - np.nonzero(op[:, x])[0].min() + 1) for x in cols}; rc = np.nonzero(row.any(0))[0]; mid = int((rc.min() + rc.max()) // 2); w = len(cols); g = max(hs.values())
    return {"widthPx": w, "greatestHeightPx": g, "heightAtTheUpperRowsMiddlePx": hs.get(mid, 0), "greatestHeightAsAShareOfTheWidth": round(g / w, 3), "heightAtTheMiddleAsAShareOfTheWidth": round(hs.get(mid, 0) / w, 3)}


def pair(work, tier):
    c = U.K["cut"]; P = np.asarray(Image.open("%s/paint/vince_%s_cam_laugh.png" % (work, tier)).convert("RGB")).astype(int)[c[1]:c[3], c[0]:c[2]]; r, g, b = P[..., 0], P[..., 1], P[..., 2]
    tint = (b - r > 16) & (b - g > 8); mag = (r > 150) & (b > 150) & (g < 110) & ~tint; red = (r - g > 110) & (r - b > 110) & ~mag; green = (g - r > 40) & (g - b > 60)
    yel = (r > 180) & (g > 170) & (b < 140); white = (r > 225) & (g > 205) & (b > 205) & (abs(g - b) < 12)
    op = red | green | mag | yel | white | tint; s = U.K["paintSkin"]; skin = (abs(r - s[0]) <= 6) & (abs(g - s[1]) <= 6) & (abs(b - s[2]) <= 6)
    full = op.copy()                                                            # the blend px: see the head of this file
    for x in np.nonzero(op.any(0))[0]:
        ys = np.nonzero(op[:, x])[0]
        for y0, y1 in zip(ys[:-1], ys[1:]):
            if y1 - y0 > 1 and not skin[y0 + 1:y1, x].any(): full[y0 + 1:y1, x] = True
    out = read(full, red); bare = read(op, red)
    if out is not None: out["blendPxTakenIn"] = int(full.sum() - op.sum()); out["heightAtTheMiddleWithoutTheBlendPx"] = None if bare is None else bare["heightAtTheUpperRowsMiddlePx"]
    return out


def copy(png):
    A = np.asarray(Image.open(png).convert("RGB")).astype(float); x0, y0, x1, y1 = K["copyMouthBox"]; r, b = A[..., 0], A[..., 2]
    teeth = (r - b < U.K["teethRedLessBlueUnder"]) & (A.min(-1) > U.K["teethLeastOver"]); op = np.zeros(teeth.shape, bool); op[y0:y1, x0:x1] = (teeth | (U.lum(A) < K["copyDarkUnderLum"]))[y0:y1, x0:x1]
    u0, v0, u1, v1 = U.K["copyUpperRowBox"]; row = np.zeros(teeth.shape, bool); row[v0:v1, u0:u1] = teeth[v0:v1, u0:u1]
    return read(op, row)


if __name__ == "__main__":
    work, png, outp = sys.argv[1:4]; git = lambda *a: subprocess.run(["git", "-C", HERE] + list(a), capture_output=True, text=True).stdout.strip()
    rec = {"what": __doc__.split("\n\n", 1)[1].replace("\n", " "), "commit": git("rev-parse", "HEAD"), "changes": "zero +changes" if not git("status", "--porcelain") else "+changes", "headMirrored": False, "reads": K, "theCopy": copy(png), "tiers": {t: pair(work, t) for t in ("film", "rough")}}
    lo, hi = K["theBarHeightAtTheMiddleOverTheWidth"]
    rec["met"] = {t: bool(rec["tiers"][t] is not None and lo <= rec["tiers"][t]["heightAtTheUpperRowsMiddlePx"] / rec["tiers"][t]["widthPx"] <= hi) for t in ("film", "rough")}
    rec["theBarIsReadOn"] = "the height in px over the width in px as it stands, not on the share rounded to three places that the row prints (till 7ef2f6f4 the rounded share was read: 70 px over 305 px, 0.2295, printed 0.23 and passed for MET against 0.23)"
    json.dump(rec, open(outp, "w"), indent=1)
    for k in ("film", "rough"): print("opening_row", k, "MET" if rec["met"][k] else "NOT MET", "inside %s to %s" % (lo, hi), json.dumps(rec["tiers"][k]))
    print("opening_row the copy", json.dumps(rec["theCopy"]))
    sys.exit(0 if all(rec["met"].values()) else 1)
