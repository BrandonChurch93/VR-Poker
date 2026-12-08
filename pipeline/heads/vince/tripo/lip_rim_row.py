#!/usr/bin/env python3
"""lip_rim_row.py <work of far_frame.sh on a pair> <folder with the pair> <the game's commit the stills were drawn on> <out json> [<out jpg>]

The lit strip under the upper lip's dark underside at the far frame (lead's B3486, B3504 (3): the red strip in the film
row of the sheet is the head's own; a row red first, before a mend): the engine's night, seed 2, tick 3,998, from the
seat's eye at 13.3 degrees, 1280 by 720, as far_frame.sh draws it lit and with lip_crest_paint.py's flat colours by part.

In every column from leftPx left of the upper row of teeth (red in the paint) to the row's right end, read from upMostPx
over the row downward: the first px that stands at or under darkLum and is no piece of the mouth, with the lip's skin
before the line over it, is the top of the lip's dark underside. From there down, the px over litLum that come before
the first px of a piece of the mouth (upper teeth, lower teeth, tongue, lining; a px the paint gives to no part that
touches one counts as that piece's edge), before the dark closes again under them, and no more than underMostPx under
a dark px, are the strip in that column. A run taller than runMostPx is the lower lip standing against the upper where
the mouth is shut at the corner and is left out (counted beside the row).
THE ROW: the strip's px that are the head's own (skin before the line, skin behind the lips, skin on the mouth's loop,
skin seen from behind) or that the paint gives to no part. The bar is 0 px on each tier (the copy holds no lit strip
between lip and teeth: STATED by the lead's reading of the sheet, not read here). Beside it, with no bar: the columns
that hold it, from which x to which, the px by part (the gums' lit px over the row are the first mouth's and stand in
no bar), and the columns left out for a tall run.
The optional jpg is the still's own px around the row, five times, twice: as drawn, and with the strip's px marked;
nothing is written on it. Writes "zero +changes" only when git status is empty.
Where far_frame.sh drew the work with FAR_FRAME_SHADOWS=off (lead's B3447 (4) d), the record says so from each tier's
back.json and the row is a print beside the one with the shadows on: it names no pair as met."""
import json, os, subprocess, sys
import numpy as np
from PIL import Image
from scipy.ndimage import binary_dilation
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import whose_px as W
K = {"litLum": 45, "darkLum": 40, "upMostPx": 40, "leftPx": 80, "underMostPx": 12, "runMostPx": 6, "barPx": 0, "fovDeg": 13.3, "seed": 2, "tick": 3998, "line": "D5.08"}
HEADS = ("theHeadsSkinBeforeTheLine", "theHeadsSkinBehindTheLips", "theHeadsSkinOnTheMouthsLoop", "theHeadsSkinSeenFromBehind")
MOUTH = ("upperTeeth", "lowerTeeth", "tongue", "theMouthsLining")


def tier(work, t):
    A = np.asarray(Image.open(os.path.join(work, "lit/vince_%s_cam13.3.png" % t)).convert("RGB")).astype(float); P = np.asarray(Image.open(os.path.join(work, "paint/vince_%s_cam13.3.png" % t)).convert("RGB")).astype(int)
    L = 0.2126 * A[..., 0] + 0.7152 * A[..., 1] + 0.0722 * A[..., 2]; k = W.classes(P); skin = W.NAMES.index("theHeadsSkinBeforeTheLine"); mouth = [W.NAMES.index(n) for n in MOUTH]; heads = [W.NAMES.index(n) for n in HEADS]
    ys, xs = np.nonzero(k == W.NAMES.index("upperTeeth")); X0, X1, Y0, Y1 = max(0, int(xs.min()) - K["leftPx"]), int(xs.max()), max(0, int(ys.min()) - K["upMostPx"]), min(L.shape[0] - 1, int(ys.max()) + 10)
    YW = min(L.shape[0] - 1, Y1 + K["upMostPx"]); ism = np.isin(k, mouth); edge = (k < 0) & binary_dilation(ism, iterations=1); M = np.zeros(L.shape, bool); by = {}; cols = []; tall = 0
    for x in range(X0, X1 + 1):
        y = Y0
        while y <= Y1 and not (L[y, x] <= K["darkLum"] and not ism[y, x]): y += 1
        if y > Y1 or not (k[Y0:y, x] == skin).any(): continue
        dark = y; run = []
        while y <= YW:      # the walk goes on under the box, so that a run the box would cut short is seen whole
            if ism[y, x] or edge[y, x]: break
            if L[y, x] <= K["darkLum"]:
                if run: break
                dark = y
            elif L[y, x] > K["litLum"]:
                if y - dark > K["underMostPx"]: break
                run.append(y)
            y += 1
        if len(run) > K["runMostPx"]: tall += 1; continue
        own = [yy for yy in run if k[yy, x] in heads or k[yy, x] < 0]
        for yy in run: nm = W.NAMES[k[yy, x]] if k[yy, x] >= 0 else "mixed"; by[nm] = by.get(nm, 0) + 1
        if own: cols.append(x); M[own, x] = True
    return {"theStripsPxOfTheHeadsOwn": int(M.sum()), "columnsThatHoldIt": len(cols), "fromXToX": [int(min(cols)), int(max(cols))] if cols else None, "pxByPart": by, "columnsLeftOutForARunTallerThanRunMostPx": tall, "columnsRead": X1 - X0 + 1}, A, M, (X0, Y0, X1 + 10, Y1)


def main():
    work, pair, game, outp = sys.argv[1:5]; pic = sys.argv[5] if len(sys.argv) > 5 else None; git = lambda *a: subprocess.run(["git", "-C", HERE] + list(a), capture_output=True, text=True).stdout.strip()
    blob = lambda t: subprocess.run(["git", "-C", HERE, "hash-object", "%s/vince-head.%s.glb" % (pair, t)], capture_output=True, text=True).stdout.strip()
    rec = {"what": __doc__.split("\n\n")[1].replace("\n", " "), "commit": git("rev-parse", "HEAD"), "changes": "zero +changes" if not git("status", "--porcelain") else "+changes", "headMirrored": False,
           "theGamesCommitTheStillsWereDrawnOn": game, "pair": {t: {"blob": blob(t), "bytes": os.path.getsize("%s/vince-head.%s.glb" % (pair, t))} for t in ("film", "rough")}, "reads": K,
           "theCopy": "0 px: STATED (the lead's reading of the sheet, B3486), not read here"}
    sh = {}
    for t in ("film", "rough"):
        f = os.path.join(work, "lit", "%s.back.json" % t); sh[t] = json.load(open(f)).get("shadows", "on") if os.path.exists(f) else "on"
    rec["theLampsShadowsInTheStills"] = sh
    ct = {}
    for t in ("film", "rough"):
        f = os.path.join(work, "lit", "%s.back.json" % t); ct[t] = json.load(open(f)).get("cut", "none") if os.path.exists(f) else "none"
    if set(ct.values()) != {"none"}: rec["theCutInTheStills"] = ct; rec["says"] = "drawn with far_frame.mjs's cut of the head's material in the page alone (lead's B3575 (4): flat, the light that leaves each px of the head's mesh is its own paint; oneSided, twoSided, the material's side): a print beside the row as the page draws it, and no pair is met by it"
    if "off" in sh.values(): rec["says"] = "drawn with the lamps' shadows off (far_frame.mjs turns the shadow pass of the page's own drawer off before the stills; every light keeps its place, colour and strength, no file of the tree is touched): a print beside the row with the shadows on, and no pair is met by it"
    bad = []; cuts = []
    for t in ("film", "rough"):
        r, A, M, box = tier(work, t); rec[t] = r
        if r["theStripsPxOfTheHeadsOwn"] > K["barPx"]: bad.append("%s: %d px of the head's own stand lit under the upper lip's dark underside in %d columns (x %s) against 0" % (t, r["theStripsPxOfTheHeadsOwn"], r["columnsThatHoldIt"], " to ".join(str(v) for v in r["fromXToX"])))
        if pic:
            B = A.copy(); B[M] = (0, 255, 0)
            for im in (A, B): cuts.append(Image.fromarray(im.astype(np.uint8)).crop(box).resize(((box[2] - box[0]) * 5, (box[3] - box[1]) * 5), Image.NEAREST))
    if pic:
        w = max(c.width for c in cuts); S = Image.new("RGB", (w, sum(c.height for c in cuts) + 8 * (len(cuts) - 1)), (128, 128, 128)); y = 0
        for c in cuts: S.paste(c, (0, y)); y += c.height + 8
        S.save(pic, quality=90); rec["picture"] = {"file": os.path.basename(pic), "px": list(S.size), "jpegQuality": 90, "rows": "film as drawn, film with the strip's px marked, rough as drawn, rough with the strip's px marked; the still's own px, five times"}
    rec["bar"] = "0 px on each tier"; rec["met"] = (not bad) and "off" not in sh.values() and set(ct.values()) == {"none"}; rec["notMet"] = bad; json.dump(rec, open(outp, "w"), indent=1)
    for t in ("film", "rough"): print("lip_rim_row", t, json.dumps(rec[t]))
    print("lip_rim_row: " + ("met" if not bad else "NOT MET: " + "; ".join(bad)))


if __name__ == "__main__": main()
