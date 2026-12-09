#!/usr/bin/env python3
# Bar 3's number on a face sheet: down the middle of the laughing mouth, the visible upper teeth's height over the
# opening's height. Works on a COPY of the sheet (never on references/approved/ itself).
#   python3 pipeline/mouth/sheet_teeth.py /tmp/ref/F1.png --panel 1200,0,2400,896 --mouth 480,470,720,600 --middle 605 --half 11
# Down each column: the dark hollow is where red < 70; the upper teeth are the pale run just above it (their colour's
# (red - blue) / red under 0.36, the lips' is over 0.38), the lower teeth the pale run just below it; a tongue seen
# between the hollow and the lower teeth (a deep red: red under 185 and (red - blue) / red over 0.5) counts as opening.
import argparse, json
import numpy as np
from PIL import Image


def measure(path, panel, mouth, middle, half):
    im = np.asarray(Image.open(path).convert("RGB")).astype(float)
    p = im[panel[1]:panel[3], panel[0]:panel[2]]
    c = p[mouth[1]:mouth[3], mouth[0]:mouth[2]]
    R, B = c[..., 0], c[..., 2]
    pale = ((R - B) / np.maximum(R, 1) < 0.36) & (R > 100)
    dark = R < 70
    tongue = (~dark) & (~pale) & (R < 185) & ((R - B) / np.maximum(R, 1) > 0.5)
    rows = []
    for x in range(middle - half - mouth[0], middle + half + 1 - mouth[0]):
        ys = np.nonzero(dark[:, x])[0]
        if len(ys) == 0:
            continue
        top, bot = ys.min(), ys.max()
        up = 0; y = top - 1; gap = 0
        while y >= 0 and (pale[y, x] or gap < 2):
            if pale[y, x]:
                up = top - y; gap = 0
            else:
                gap += 1
            y -= 1
        # below the hollow: the tongue (a deep red, darker than the lips), then the lower teeth (pale), to the lower lip
        tng = 0; y = bot + 1
        while y < c.shape[0] and tongue[y, x]:
            tng += 1; y += 1
        # a paler tongue the colour rule lets go: if a pale run (the lower teeth) starts within reach below, what lies
        # between it and the hollow is tongue
        reach = int(max(24, 1.5 * (bot - top + 1)))
        below = np.nonzero(pale[bot + 1:bot + 1 + reach, x])[0]
        if len(below) and below[0] > tng:
            tng = int(below[0])
        bot2 = bot + tng
        lo = 0; y = bot2 + 1; gap = 0
        while y < c.shape[0] and (pale[y, x] or gap < 2):
            if pale[y, x]:
                lo = y - bot2; gap = 0
            else:
                gap += 1
            y += 1
        rows.append((up, bot - top + 1 + tng, lo))
    a = np.array(rows, float)
    opening = a.sum(1)
    return {"columns": len(a), "upperTeethPx": round(float(a[:, 0].mean()), 1), "hollowAndTonguePx": round(float(a[:, 1].mean()), 1), "lowerTeethPx": round(float(a[:, 2].mean()), 1),
            "openingPx": round(float(opening.mean()), 1), "upperTeethOverOpening": round(float(a[:, 0].mean() / opening.mean()), 3)}


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("sheet"); ap.add_argument("--panel", required=True); ap.add_argument("--mouth", required=True)
    ap.add_argument("--middle", type=int, required=True); ap.add_argument("--half", type=int, default=11)
    a = ap.parse_args()
    assert "references/approved" not in a.sheet, "work on a copy"
    print(json.dumps(measure(a.sheet, [int(x) for x in a.panel.split(",")], [int(x) for x in a.mouth.split(",")], a.middle, a.half)))
