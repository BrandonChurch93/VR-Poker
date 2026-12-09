#!/usr/bin/env python3
"""
Reads skin or denim inside a box of a picture, the same way for a drawn still and for an approved picture's /tmp copy.

  python3 pipeline/look/bench/hands_tools/skin_measure.py "<picture>|<name>|<x0,y0,x1,y1>|<skin or cuff>[|<mask_picture>]" ...

The box is in shares of the picture's width and height. Skin is a pixel with r > g + 12, g >= b - 4 and r > 110;
denim is one with b > r + 15 and b > 70, or every pixel inside the box whose matching <mask_picture> pixel is > 128
when a GPU mark pass is provided (B3999 (1)). For each box: the count, the median colour, the share of the pixels over 240
in red, the median saturation ((max - min) / max), and the 5th, 50th and 95th percentile of the luma with their spread.

Boxes used on a 2720x1530 still from the eyes at rest (hand.before-draw, seed 1987, frame 30):
  his left hand 0.335,0.80,0.44,0.95; his right hand 0.565,0.80,0.665,0.95; his cuffs 0.28,0.90,0.72,1.0.
Boxes used on H5 (references/approved, read from a copy in /tmp only):
  right hand 0.55,0.74,0.75,0.95; left hand 0.16,0.72,0.30,0.92; right cuff 0.72,0.76,1.0,1.0; left cuff 0.0,0.80,0.2,1.0.
"""
import json
import sys

import numpy as np
from PIL import Image


def read(path, box, kind, mask_path=None):
    if "references/approved" in path:
        raise SystemExit("an approved picture is read from a copy in /tmp only")
    im = np.asarray(Image.open(path).convert("RGB")).astype(int)
    h, w, _ = im.shape
    x0, y0, x1, y1 = [int(v) for v in (box[0] * w, box[1] * h, box[2] * w, box[3] * h)]
    c = im[y0:y1, x0:x1].reshape(-1, 3)
    if mask_path:
        mk = np.asarray(Image.open(mask_path).convert("RGB"))
        m = mk[y0:y1, x0:x1, 0].reshape(-1) > 128
    else:
        r, g, b = c[:, 0], c[:, 1], c[:, 2]
        m = ((r > g + 12) & (g >= b - 4) & (r > 110)) if kind == "skin" else ((b > r + 15) & (b > 70))
    s = c[m]
    if len(s) == 0:
        return None
    mx, mn = s.max(1), s.min(1)
    luma = 0.2126 * s[:, 0] + 0.7152 * s[:, 1] + 0.0722 * s[:, 2]
    p = np.percentile(luma, [5, 50, 95])
    return {
        "pixels": int(len(s)),
        "median": [int(v) for v in np.median(s, 0)],
        "over240RedPercent": round(100 * float((s[:, 0] > 240).mean()), 1),
        "saturation": round(float(np.median((mx - mn) / np.maximum(mx, 1))), 2),
        "luma5_50_95": [int(v) for v in p],
        "lumaSpread": int(p[2] - p[0]),
    }


for a in sys.argv[1:]:
    parts = a.split("|")
    path, name, box, kind = parts[0], parts[1], parts[2], parts[3]
    mask_path = parts[4] if len(parts) > 4 and parts[4] else None
    print(name, json.dumps(read(path, [float(v) for v in box.split(",")], kind, mask_path)))
