#!/usr/bin/env python3
"""whose_px.py <lit still, png> <its paint, png> <out json> <out picture, jpg> [<name of the frame>]

Whose px are they (lead's B3382 (2) and (3)): on one lit still and its paint (lip_crest_paint.py's flat colours by part,
as lip_crest_lit.sh and far_frame.sh draw them), two reads, each px named by the part the paint gives it:
the head's skin before the line (grey), the head's skin behind the lips (blue), the head's skin on the first mouth's
loop (orange), the head's skin seen from behind (cyan), and the first mouth's pieces: upper teeth (red), lower teeth
(green), tongue (yellow), gums (magenta), the mouth's lining (white); all else is `other` (the pick, the room).

(1) THE CORNERS' LIT STRIPS: in each of lip_crest_lit.json's two corner boxes, the px that are not the head's skin
before the line, not teeth and not the pick or the room, and stand lit over lumOver (Rec. 709 luma of the 8 bit values),
by part. This is that row's own count laid out by part and over all the mouth's parts, not blue alone.
(2) THE DARK BETWEEN LIP AND TEETH: in every column that holds px of the upper row of teeth, the px from the row's top
px up to the first px of the head's skin before the line that stands over seamLumOver (the lip showing), 40 px up at the
most; how many columns hold any, how tall they stand (mean and greatest) against the teeth's own height in the column,
and by part. No bar: a print for the lead.
The picture: the still's own px of the mouth's box three times over, the lit still at the left and the paint at the right,
nothing written on it. Writes "zero +changes" only when git status is empty."""
import json, os, subprocess, sys
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import upper_lip_row as U
K = {"paintSkin": U.K["paintSkin"], "lumOver": 60, "seamLumOver": 40, "upMostPx": 40, "pictureAroundPx": 60, "leftCornerBox": [430, 410, 560, 530], "rightCornerBox": [690, 410, 790, 530]}
PAL = {"theHeadsSkinBeforeTheLine": (128, 128, 128), "upperTeeth": (255, 0, 0), "lowerTeeth": (0, 255, 0), "tongue": (255, 255, 0), "gums": (255, 0, 255), "theMouthsLining": (255, 255, 255),
       "theHeadsSkinOnTheMouthsLoop": (255, 128, 0), "theHeadsSkinBehindTheLips": (0, 0, 255), "theHeadsSkinSeenFromBehind": (0, 255, 255)}
NAMES = list(PAL)


def classes(P):
    """the part of each px by upper_lip_row.py's own cuts of the paint (the page's grade moves the flat colours a little); -1 where none"""
    r, g, b = P[..., 0], P[..., 1], P[..., 2]; ps = K["paintSkin"]
    tint = (b - r > 16) & (b - g > 8); mag = (r > 150) & (b > 150) & (g < 110) & ~tint; red = (r - g > 110) & (r - b > 110) & ~mag; green = (g - r > 40) & (g - b > 60)
    yel = (r > 180) & (g > 170) & (b < 140); white = (r > 225) & (g > 205) & (b > 205) & (abs(g - b) < 12); ora = (r > 190) & (g > 80) & (g < 175) & (b < 90) & (r - g > 50) & ~red; cyan = (g > 150) & (b > 150) & (r < 110)
    skin = (abs(r - ps[0]) <= 6) & (abs(g - ps[1]) <= 6) & (abs(b - ps[2]) <= 6) & ~(tint | mag | red | green | yel | white)
    k = np.full(r.shape, -1)
    for nm, m in (("theHeadsSkinBeforeTheLine", skin), ("theMouthsLining", white), ("tongue", yel), ("lowerTeeth", green), ("upperTeeth", red), ("gums", mag), ("theHeadsSkinOnTheMouthsLoop", ora), ("theHeadsSkinSeenFromBehind", cyan & ~tint), ("theHeadsSkinBehindTheLips", tint & ~cyan)):
        k[m] = NAMES.index(nm)
    return k


def main():
    litp, paintp, outp, pic = sys.argv[1:5]; frame = sys.argv[5] if len(sys.argv) > 5 else ""
    git = lambda *a: subprocess.run(["git", "-C", HERE] + list(a), capture_output=True, text=True).stdout.strip()
    A = np.asarray(Image.open(litp).convert("RGB")).astype(float); P = np.asarray(Image.open(paintp).convert("RGB")).astype(int)
    L = 0.2126 * A[..., 0] + 0.7152 * A[..., 1] + 0.0722 * A[..., 2]; k = classes(P)
    rec = {"what": __doc__.split("\n\n")[1].replace("\n", " "), "commit": git("rev-parse", "HEAD"), "changes": "zero +changes" if not git("status", "--porcelain") else "+changes", "headMirrored": False,
           "frame": frame, "reads": K, "corners": {}}
    inside = [NAMES.index(n) for n in ("theHeadsSkinBehindTheLips", "theHeadsSkinOnTheMouthsLoop", "theHeadsSkinSeenFromBehind", "tongue", "gums", "theMouthsLining")]
    for nm in ("leftCornerBox", "rightCornerBox"):
        x0, y0, x1, y1 = K[nm]; kk = k[y0:y1, x0:x1]; lit = L[y0:y1, x0:x1] > K["lumOver"]
        rec["corners"][nm] = {"litPxByPart": {NAMES[i]: int(((kk == i) & lit).sum()) for i in inside}, "litPx": int((np.isin(kk, inside) & lit).sum())}
    up = NAMES.index("upperTeeth"); skin = 0; cols = np.nonzero((k == up).any(0))[0]; by = {n: 0 for n in NAMES + ["other"]}; tall = []; teeth = []; n = 0
    for x in cols:
        ys = np.nonzero(k[:, x] == up)[0]; t = int(ys.min()); y = t - 1; run = []
        while y >= 0 and t - y <= K["upMostPx"] and not (k[y, x] == skin and L[y, x] > K["seamLumOver"]):
            run.append(y); y -= 1
        if t - y > K["upMostPx"]: continue
        teeth.append(len(ys))
        if run:
            n += 1; tall.append(len(run))
            for yy in run: by[NAMES[k[yy, x]] if k[yy, x] >= 0 else "other"] += 1
    rec["theDarkBetweenLipAndTeeth"] = {"columnsWithTheUpperRow": int(len(cols)), "columnsRead": len(teeth), "columnsThatHoldAny": n, "pxTallMean": round(float(np.mean(tall)), 2) if tall else 0.0, "pxTallGreatest": int(max(tall)) if tall else 0,
                                        "theTeethsOwnHeightInThoseColumnsMeanPx": round(float(np.mean(teeth)), 2) if teeth else 0.0, "px": int(sum(tall)), "pxByPart": {a: b for a, b in by.items() if b}}
    ys, xs = np.nonzero(np.isin(k, [NAMES.index(n) for n in ("upperTeeth", "lowerTeeth")]))                     # the two rows of teeth and pictureAroundPx about them
    if len(xs):
        m = K["pictureAroundPx"]; x0, x1, y0, y1 = max(xs.min() - m, 0), min(xs.max() + m, A.shape[1]), max(ys.min() - m, 0), min(ys.max() + m, A.shape[0])
        a = Image.fromarray(A[y0:y1, x0:x1].astype(np.uint8)).resize(((x1 - x0) * 3, (y1 - y0) * 3), Image.NEAREST); b = Image.fromarray(P[y0:y1, x0:x1].astype(np.uint8)).resize(a.size, Image.NEAREST)
        S = Image.new("RGB", (a.size[0] * 2 + 12, a.size[1]), (64, 64, 64)); S.paste(a, (0, 0)); S.paste(b, (a.size[0] + 12, 0)); S.save(pic, quality=90)
        rec["picture"] = {"file": os.path.basename(pic), "theStillsOwnPx": [int(x0), int(y0), int(x1), int(y1)], "times": 3, "left": "the lit still", "right": "the paint"}
    json.dump(rec, open(outp, "w"), indent=1)
    print("whose_px", frame, json.dumps({"corners": rec["corners"], "between": rec["theDarkBetweenLipAndTeeth"]}))


if __name__ == "__main__": main()
