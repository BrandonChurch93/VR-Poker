#!/usr/bin/env python3
# Bar 3's number on a face sheet: down the middle of the laughing mouth, the visible upper teeth's height over the
# opening's height. Works on a COPY of the sheet (never on references/approved/ itself).
#   python3 pipeline/mouth/sheet_teeth.py /tmp/ref/F1.png --panel 1200,0,2400,896 --mouth 480,470,720,600 --middle 605 --half 11
# Down each column: the dark hollow is where red < 70; the upper teeth are the pale run just above it (their colour's
# (red - blue) / red under 0.36, the lips' is over 0.38), the lower teeth the pale run just below it.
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
        lo = 0; y = bot + 1; gap = 0
        while y < c.shape[0] and (pale[y, x] or gap < 2):
            if pale[y, x]:
                lo = y - bot; gap = 0
            else:
                gap += 1
            y += 1
        rows.append((up, bot - top + 1, lo))
    a = np.array(rows, float)
    opening = a.sum(1)
    return {"columns": len(a), "upperTeethPx": round(float(a[:, 0].mean()), 1), "hollowPx": round(float(a[:, 1].mean()), 1), "lowerTeethPx": round(float(a[:, 2].mean()), 1),
            "openingPx": round(float(opening.mean()), 1), "upperTeethOverOpening": round(float(a[:, 0].mean() / opening.mean()), 3)}


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("sheet"); ap.add_argument("--panel", required=True); ap.add_argument("--mouth", required=True)
    ap.add_argument("--middle", type=int, required=True); ap.add_argument("--half", type=int, default=11)
    a = ap.parse_args()
    assert "references/approved" not in a.sheet, "work on a copy"
    print(json.dumps(measure(a.sheet, [int(x) for x in a.panel.split(",")], [int(x) for x in a.mouth.split(",")], a.middle, a.half)))
