#!/usr/bin/env python3
"""The laugh's five numbers, read by one rule from both halves of two pack pairs (the sheet's tile left, the render
right; a half is 600 x 680 at 2 px a mm, eye line on row 250, middle on column 300).

  python3 pipeline/heads/donnie/measure_laugh.py --rest <rest_front pair> --laugh <laugh pair> [--marks out.png]

It reads pictures only and marks nothing by hand.

  1 eye      eye_profile.py's opening (lower lid's row less the upper lid's line) at the iris's middle column and at
             8, 16 and 24 px to each side, in the laugh and at rest: the laugh's over the rest's at the middle, and
             the sum over the seven columns (how much eye is seen, not only how tall it is in the middle).
  2 mouth    measure_mouth.py's opening: its width over its height down the middle.
  3 teeth    measure_mouth.py's lower teeth: pixels, the columns they span, and whether any lie on the middle column.
  4 mustache against the nose. A pixel is mustache when it is dark (luminance under 88: the lip's skin in the
             nose's shade is lighter; at 105 the shade the built nose casts on the lip in the laugh, luminance 87
             to 111, joined the patch; the sheet's laughing tile reads the same top, base, lower edge and bow at
             105, 95 and 88 and its outer end 0.5 mm less at 88; the sheet's rest tile reads its top 1 mm lower
             at 88 than at 105), brown rather than red (red minus green under 54: the shade under the nose and the
             lips are redder) and not the mouth's inside (green over red above 0.5), between 40 and 145 mm
             under the eye line and within 85 mm of the middle. Gaps of up to 4 px (light strands) are closed. Thin
             lines of such pixels (the crease under the nose, a fold's shade) are dropped by opening the mask
             with a 5 x 5 square; the mustache is the largest joined patch left, and a second one if it is at
             least a quarter as large (the two halves, parted at the middle), grown back by 2 px inside the mask.
             In a column the mustache is the patch's longest run at least 8 px long (breaks of up to 5 px allowed);
             columns are kept from 8 mm beside the middle outward while each run touches the one before (within
             5 px), until 3 columns in a row do not. The mustache's top is the median of the tops over the columns
             8 to 16 mm beside the middle on the picture's left (on the right the nose's shade lies on the lip
             under both lights and joins the patch). Where a band of shade lies on the mustache's top and
             joins the patch, the top is taken under the light line between the two (see the code). The nose's base is, in those same columns, the darkest row
             of the 16 mm above the mustache's top (the nostril or the crease under the nose), median. The gap is
             the top less the base, in mm. The same reading is made on the rest pair.
  5 bow      the mustache's lower edge at the middle (median over the same columns) against its end (the lowest
             row of the patch) on each side: end less middle, in mm, plus is lower. The bar's number is the
             picture's left side, the lit one on the sheet (on its shaded side the cheek's shade joins the end). Also the
             patch's outer ends in mm from the middle, beside the mouth's corners from 2.
  6 mouth over face   the opening's width from 2 over the face's width on the row of the opening's corners. The
             face's edge is looked for from 72 mm beside the middle outward (outside the mustache's ends) by
             measure_face.py's rule: the sheet's light ground, or a fall of luminance to under 0.8 of the 12 px before.
"""
import argparse
import json
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import eye_profile  # noqa: E402
import measure_mouth  # noqa: E402

HALF, GAP, EYE_ROW, MID, PX = 600, 12, 250, 300, 2.0
TOP, BOTTOM = EYE_ROW + 80, EYE_ROW + 290


def lum(a):
    return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]


def longest_run(col):
    """the longest run of True at least 8 long, breaks of up to 5 allowed: (first, last) or None"""
    ys = np.where(col)[0]
    best = None
    if len(ys):
        start = prev = ys[0]
        for y in list(ys[1:]) + [None]:
            if y is None or y - prev > 6:
                if prev - start + 1 >= 8 and (best is None or prev - start > best[1] - best[0]):
                    best = (int(start), int(prev))
                start = y
            prev = y
    return best


def mustache(a):
    L = lum(a)
    m = (L < 88) & (a[..., 0] - a[..., 1] < 54) & (a[..., 1] / np.maximum(a[..., 0], 1) > 0.5)
    m[:TOP] = False; m[BOTTOM:] = False; m[:, :MID - 170] = False; m[:, MID + 170:] = False
    m = ndimage.binary_closing(m, structure=np.ones((3, 3), bool), iterations=2)
    core = ndimage.binary_opening(m, structure=np.ones((5, 5), bool))
    lab, n = ndimage.label(core)
    if not n:
        return None
    sizes = ndimage.sum(core, lab, range(1, n + 1))
    keep = np.zeros(m.shape, bool)
    for q in np.argsort(sizes)[::-1][:2]:                       # the two halves may be parted at the middle
        if sizes[q] >= 0.25 * sizes.max():
            keep |= lab == q + 1
    keep = ndimage.binary_dilation(keep, structure=np.ones((5, 5), bool)) & m
    runs = {}
    for side in (-1, 1):
        last = None; miss = 0
        for k in range(16, 170):
            c = MID + side * k
            r = longest_run(keep[:, c])
            if r is None or (last is not None and (r[0] > last[1] + 5 or r[1] < last[0] - 5)):
                miss += 1
                if miss >= 3 and last is not None:
                    break
                continue
            miss = 0; last = r; runs[c] = r
    if not runs:
        return None
    near = [c for c in runs if 16 <= MID - c <= 32]
    top = float(np.median([runs[c][0] for c in near])); low = float(np.median([runs[c][1] for c in near]))
    # a band of shade lying on the mustache's top (the nose's shade on the lip) is as dark as the piece and joins
    # the patch. It is told from the piece by the light line between the two: a row, in the upper 0.4 of the run,
    # whose luminance (median over these columns) is at least 1.12 of the three rows above it and 1.25 of the
    # three rows two below it. The top is then the first row under the lowest such line that is nearer the dark
    # below than the line.
    rowmed = lambda r: float(np.median(L[r, near]))
    t0 = int(round(top)); line = None
    for r in range(t0 + 1, t0 + int(0.4 * (low - top))):
        above = float(np.median([rowmed(q) for q in range(r - 4, r - 1)])); below = float(np.median([rowmed(q) for q in range(r + 2, r + 5)]))
        if rowmed(r) >= 1.12 * above and rowmed(r) >= 1.25 * below:
            line = (r, below)
    if line is not None:
        r = line[0] + 1
        while rowmed(r) > 0.5 * (rowmed(line[0]) + line[1]):
            r += 1
        top = float(r)
        for c in near:
            runs[c] = (r, runs[c][1])
    base = []
    for c in near:
        t = runs[c][0]
        seg = L[t - 32:t, c - 1:c + 2].mean(axis=1)
        base.append(t - 32 + int(np.argmin(seg)))
    base = float(np.median(base))
    ends = {}
    for nm, side in (("pictureLeft", -1), ("pictureRight", 1)):
        cs = [c for c in runs if (c - MID) * side > 0]
        ends[nm] = dict(outerEndMmFromMiddle=round(max(abs(c - MID) for c in cs) / PX, 1), lowestMm=round((max(runs[c][1] for c in cs) - EYE_ROW) / PX, 1))
    for e in ends.values():
        e["endLessMiddleLowerEdgeMm"] = round(e["lowestMm"] - (low - EYE_ROW) / PX, 1)
    return dict(topUnderEyeLineMm=round((top - EYE_ROW) / PX, 1), lowerEdgeAtMiddleUnderEyeLineMm=round((low - EYE_ROW) / PX, 1),
                noseBaseUnderEyeLineMm=round((base - EYE_ROW) / PX, 1), topLessNoseBaseMm=round((top - base) / PX, 1),
                heightAtMiddleMm=round((low - top + 1) / PX, 1), ends=ends,
                bowEndLessMiddleLowerEdgeMm=ends["pictureLeft"]["endLessMiddleLowerEdgeMm"], runs=runs)


def face_width(half, row):
    L = half.mean(axis=2); mx = half.max(axis=2); mn = half.min(axis=2)
    ground = ((mx - mn) / np.maximum(mx, 1) < 0.06) & (mx > 170)
    prof = np.median(L[row - 2:row + 3], axis=0); gr = ground[row - 2:row + 3].sum(axis=0) >= 3
    edge = []
    for sg in (-1, 1):
        x = int(MID + sg * 72 * PX)
        while 14 < x < HALF - 15:
            ref = np.median(prof[x - 12:x] if sg > 0 else prof[x + 1:x + 13])
            if gr[x] or prof[x] < 0.8 * ref:
                break
            x += sg
        edge.append(x)
    return edge


def eyes(half):
    out = {}
    for e, x in eye_profile.EYES.items():
        r = eye_profile.read_eye(half, x)
        out[e] = {k: v.get("opening") for k, v in r["columns"].items()}
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--rest", required=True); ap.add_argument("--laugh", required=True); ap.add_argument("--marks")
    a = ap.parse_args()
    rest = np.asarray(Image.open(a.rest).convert("RGB")).astype(float)
    laugh = np.asarray(Image.open(a.laugh).convert("RGB")).astype(float)
    marks = laugh.copy().astype(np.uint8)
    res = {}
    for nm, x0 in (("sheet", 0), ("render", HALF + GAP)):
        hr, hl = rest[:, x0:x0 + HALF], laugh[:, x0:x0 + HALF]
        er, el = eyes(hr), eyes(hl)
        mid_r = [er[e]["0"] for e in er]; mid_l = [el[e]["0"] for e in el]
        ok = [e for e in er if all(v is not None for v in er[e].values()) and all(v is not None for v in el[e].values())]
        sum_r = float(np.mean([sum(er[e].values()) for e in ok])) if ok else None
        sum_l = float(np.mean([sum(el[e].values()) for e in ok])) if ok else None
        eye = dict(openingAtIrisMiddlePx=dict(rest=mid_r, laugh=mid_l), laughOverRest=round(float(np.mean(mid_l) / np.mean(mid_r)), 3),
                   laughByColumnPx=el, restByColumnPx=er,
                   sumOverSevenColumnsLaughOverRest=round(sum_l / sum_r, 3) if ok else None)
        mo, _ = measure_mouth.read(hl.astype(np.uint8))
        mouth = dict(widePx=mo["wide"]["px"], tallPx=mo["tall"]["px"], wideOverTall=round(mo["wide"]["px"] / max(mo["tall"]["px"], 1e-6), 2),
                     cornersMmFromMiddle=[round((MID - mo["wide"]["cornerColumns"][0]) / PX, 1), round((mo["wide"]["cornerColumns"][1] - MID) / PX, 1)],
                     upperTeethPx=mo["upperTeeth"]["px"] if mo["upperTeeth"] else None)
        crow = int(round(float(np.mean(mo["wide"]["cornerRows"]))))
        fe = face_width(hl, crow)
        mouth["overFace"] = dict(row=crow, faceEdgesPx=fe, faceWidePx=fe[1] - fe[0], mouthOverFace=round(mo["wide"]["px"] / float(fe[1] - fe[0]), 3))
        marks[crow, x0 + fe[0]:x0 + fe[0] + 12] = (0, 255, 255); marks[crow, x0 + fe[1] - 12:x0 + fe[1]] = (0, 255, 255)
        lt = mo["lowerTeeth"]
        teeth = dict(pixels=lt["pixels"], columns=lt["columns"], seenOnTheMiddleColumn=lt["rowsAtColumnsFromTheMiddle"]["0"] is not None,
                     rowsAtColumnsFromTheMiddle=lt["rowsAtColumnsFromTheMiddle"])
        ml, mr = mustache(hl), mustache(hr)
        for c, (t, b) in (ml or {}).get("runs", {}).items():
            marks[t, x0 + c] = (0, 255, 0); marks[b, x0 + c] = (0, 255, 0)
        if ml:
            row = int(round(ml["noseBaseUnderEyeLineMm"] * PX + EYE_ROW)); marks[row, x0 + MID - 34:x0 + MID + 35] = (255, 255, 0)
        for d in (ml, mr):
            if d:
                d.pop("runs")
        res[nm] = dict(eye=eye, mouth=mouth, lowerTeeth=teeth, mustacheInTheLaugh=ml, mustacheAtRest=mr)
    if a.marks:
        Image.fromarray(marks).save(a.marks)
    s, r = res["sheet"], res["render"]
    res["theBar"] = {
        "1 eye opening, laugh over rest": dict(sheet=s["eye"]["laughOverRest"], render=r["eye"]["laughOverRest"]),
        "1b eye seen over seven columns, laugh over rest": dict(sheet=s["eye"]["sumOverSevenColumnsLaughOverRest"], render=r["eye"]["sumOverSevenColumnsLaughOverRest"]),
        "2 mouth opening, width over height": dict(sheet=s["mouth"]["wideOverTall"], render=r["mouth"]["wideOverTall"]),
        "3 lower teeth, pixels and whether on the middle column": dict(sheet=[s["lowerTeeth"]["pixels"], s["lowerTeeth"]["seenOnTheMiddleColumn"]], render=[r["lowerTeeth"]["pixels"], r["lowerTeeth"]["seenOnTheMiddleColumn"]]),
        "4 mustache top less nose base, mm": dict(sheet=s["mustacheInTheLaugh"] and s["mustacheInTheLaugh"]["topLessNoseBaseMm"], render=r["mustacheInTheLaugh"] and r["mustacheInTheLaugh"]["topLessNoseBaseMm"]),
        "5 bow: end less middle lower edge, mm (picture's left)": dict(sheet=s["mustacheInTheLaugh"] and s["mustacheInTheLaugh"]["bowEndLessMiddleLowerEdgeMm"], render=r["mustacheInTheLaugh"] and r["mustacheInTheLaugh"]["bowEndLessMiddleLowerEdgeMm"]),
        "6 mouth's width over the face's width on the corners' row": dict(sheet=s["mouth"]["overFace"]["mouthOverFace"], render=r["mouth"]["overFace"]["mouthOverFace"]),
    }
    print(json.dumps(res, indent=1))


if __name__ == "__main__":
    main()
