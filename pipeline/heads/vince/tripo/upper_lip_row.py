#!/usr/bin/env python3
"""upper_lip_row.py <work of lip_crest_lit.sh on a pair> <the copy of F2's laughing face, png> <out json>

The upper lip over the upper teeth at the laugh's still, against the copy's (lead's B3157 (3)): in the copy the lip
runs lit into the teeth; a reader (tz4 on m128) measured dark between lip and teeth in every column of the pair's still.

Read on the lit still and its paint (lip_crest_lit.sh's, the seat's eye, 13.3 degrees upright, 1280 by 720), both tiers,
and on the copy by the same steps. In every column that holds px of the upper row of teeth: the teeth's top px; the band
of px directly above it, tall bandShareOfTheRowsWidth of the upper row's width; the lit level = the median Lum of the
skin px that stand between 2 and 4 band heights above the teeth; a px of the band is UPPER LIP SHOWING when it is the
head's skin before the line (in the paint: not a mouth's part, not the skin behind the line, not the toothpick) and its
Lum is at least litShare of the lit level. The number is the share of the band's px that are upper lip showing. The bar
is the copy's own share, read by the same steps, less nothing: a pair's tier is met when its share is at least the copy's.
Beside it, with no bar: the px between the teeth's top and the first px of upper lip showing above it (mean and greatest
over the columns), and the columns with a px under Lum 25 in the band.

A second row (lead's B3262 (2), from a reader's count on m154: "a black seam between the upper lip and the teeth in every
teeth column", the copy 0 of 79 with its darkest Lum above the teeth 73): a column of the upper row HOLDS A SEAM when a
px of its band has Lum under seamUnderLum. The bar is the copy's own count of such columns by the same steps (0): a
tier is met when it holds no more columns with a seam than the copy. The seam's px and its mean height over the columns
that hold it stand beside it with no bar.

In the copy there is no paint: the upper row's px are the px of low colour (red less blue under teethRedLessBlueUnder,
least of the three over teethLeastOver) inside the box copyUpperRowBox of the copy's own px; every other px of the band
is taken as skin. Writes "zero +changes" only when git status is empty.

THE CUT (lead's B4975 (1)): the px of the still that this tool and every tool that reads its "cut" take, x0, y0, x1, y1.
Till this commit it began at x 400; the opening at this still runs from x 349 to 704 on film and from x 358 to 700 on
rough (in all 25 work folders that stood on 9 December), so the 51 and 42 columns at the picture's left were in no row.
It begins at x 300 now and holds the whole opening. No bar moves with it; a record made before it reads the cut it
was made with in its own "reads".
"""
import json, os, subprocess, sys
import numpy as np
from PIL import Image
K = {"bandShareOfTheRowsWidth": 0.06, "litShare": 0.6, "darkUnderLum": 25, "seamUnderLum": 40, "teethRedLessBlueUnder": 45, "teethLeastOver": 95, "copyUpperRowBox": [540, 535, 690, 582], "cut": [300, 330, 880, 690], "paintSkin": [208, 191, 191]}
HERE = os.path.dirname(os.path.abspath(__file__))


def git(*a):
    return subprocess.run(["git", "-C", HERE] + list(a), capture_output=True, text=True).stdout.strip()


def lum(a):
    return a[..., 0] * 0.2126 + a[..., 1] * 0.7152 + a[..., 2] * 0.0722


def read(row, skin, L):
    """row: the upper row's px; skin: px that may be upper lip; L: Lum. All the same shape."""
    cols = np.nonzero(row.any(0))[0]
    if len(cols) == 0: return None
    width = int(cols.max() - cols.min() + 1); H = max(int(round(K["bandShareOfTheRowsWidth"] * width)), 3)
    tops = {int(x): int(np.nonzero(row[:, x])[0].min()) for x in cols}
    far = [L[y, x] for x, t in tops.items() for y in range(max(t - 4 * H, 0), max(t - 2 * H, 0)) if skin[y, x]]
    lit = float(np.median(far)) if far else 0.0; level = K["litShare"] * lit
    band = show = 0; gaps = []; darkCols = 0; seamCols = seamPx = 0
    for x, t in tops.items():
        ys = np.arange(max(t - H, 0), t); band += len(ys); ok = skin[ys, x] & (L[ys, x] >= level); show += int(ok.sum())
        up = np.arange(t - 1, max(t - 4 * H, 0) - 1, -1); first = np.nonzero(skin[up, x] & (L[up, x] >= level))[0]
        gaps.append(int(first[0]) if len(first) else len(up)); darkCols += int((L[ys, x] < K["darkUnderLum"]).any()); sm = int((L[ys, x] < K["seamUnderLum"]).sum()); seamCols += int(sm > 0); seamPx += sm
    return {"columnsWithTheUpperRow": len(cols), "theUpperRowsWidthPx": width, "bandTallPx": H, "litLevelLum": round(lit, 1), "bandPx": band, "upperLipShowingPx": show, "share": round(show / band, 3),
            "pxFromTheTeethsTopToTheFirstUpperLipShowing": {"mean": round(float(np.mean(gaps)), 2), "greatest": int(max(gaps)), "meanAsAShareOfTheRowsWidth": round(float(np.mean(gaps)) / width, 4)},
            "columnsWithASeam": seamCols, "seamPx": seamPx, "seamPxMeanOverTheColumnsThatHoldIt": round(seamPx / seamCols, 2) if seamCols else 0.0, "columnsWithAPxUnderLum25InTheBand": darkCols, "leastLumInTheBand": round(float(min(L[max(t - H, 0):t, x].min() for x, t in tops.items())), 1)}


def pair(work, tier):
    c = K["cut"]; P = np.asarray(Image.open("%s/paint/vince_%s_cam_laugh.png" % (work, tier)).convert("RGB")).astype(int)[c[1]:c[3], c[0]:c[2]]; r, g, b = P[..., 0], P[..., 1], P[..., 2]
    A = np.asarray(Image.open("%s/lit/vince_%s_cam_laugh.png" % (work, tier)).convert("RGB")).astype(float)[c[1]:c[3], c[0]:c[2]]
    tint = (b - r > 16) & (b - g > 8); mag = (r > 150) & (b > 150) & (g < 110) & ~tint; red = (r - g > 110) & (r - b > 110) & ~mag; green = (g - r > 40) & (g - b > 60)
    yel = (r > 180) & (g > 170) & (b < 140); white = (r > 225) & (g > 205) & (b > 205) & (abs(g - b) < 12)
    skin = (abs(r - K["paintSkin"][0]) <= 6) & (abs(g - K["paintSkin"][1]) <= 6) & (abs(b - K["paintSkin"][2]) <= 6)      # the paint's one colour for the skin before the line
    return read(red, skin & ~(tint | mag | red | green | yel | white), lum(A))


def copy(png):
    A = np.asarray(Image.open(png).convert("RGB")).astype(float); x0, y0, x1, y1 = K["copyUpperRowBox"]; r, b = A[..., 0], A[..., 2]
    teeth = (r - b < K["teethRedLessBlueUnder"]) & (A.min(-1) > K["teethLeastOver"]); row = np.zeros(teeth.shape, bool); row[y0:y1, x0:x1] = teeth[y0:y1, x0:x1]
    return read(row, ~teeth, lum(A))


if __name__ == "__main__":
    work, png, outp = sys.argv[1:4]
    C = copy(png); rec = {"what": __doc__.split("\n\n")[1].replace("\n", " "), "commit": git("rev-parse", "HEAD"), "changes": "zero +changes" if not git("status", "--porcelain") else "+changes", "headMirrored": False,
                          "still": "Vince, line C6.21, face laugh, preset hand.before-draw, the seat's eye, 13.3 degrees upright, 1280 by 720; the laugh starts at tick 1,200 and the still stands 60 ticks on; whether a blink stands in it: UNKNOWN",
                          "reads": K, "work": os.path.relpath(os.path.abspath(work), git("rev-parse", "--show-toplevel")), "theCopy": C, "barShare": C["share"], "barColumnsWithASeam": C["columnsWithASeam"], "tiers": {}}
    bad = []
    for tier in ("film", "rough"):
        R = pair(work, tier); rec["tiers"][tier] = R
        if R is None or R["share"] < C["share"]: bad.append("%s: %s of the band is upper lip showing against the copy's %.3f" % (tier, "none" if R is None else "%.3f" % R["share"], C["share"]))
        if R is None or R["columnsWithASeam"] > C["columnsWithASeam"]: bad.append("%s: %s of %s columns of the upper row hold a seam (a px under Lum %d in the band over the teeth) against the copy's %d of %d" % (tier, "no read" if R is None else R["columnsWithASeam"], "none" if R is None else R["columnsWithTheUpperRow"], K["seamUnderLum"], C["columnsWithASeam"], C["columnsWithTheUpperRow"]))
        print("upper_lip_row", tier, json.dumps(R))
    print("upper_lip_row the copy", json.dumps(C))
    rec["met"] = not bad; rec["notMet"] = bad
    json.dump(rec, open(outp, "w"), indent=1)
    print("upper_lip_row: " + ("met" if not bad else "NOT MET: " + "; ".join(bad)))
