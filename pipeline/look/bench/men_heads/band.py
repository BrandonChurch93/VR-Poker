#!/usr/bin/env python3
"""The band between a man's jaw and his collar's rim: how wide, how dark, and which face of the collar it is.

  python3 pipeline/look/bench/men_heads/band.py out/work/men_heads/<label> [...]

Reads the pictures band.mjs wrote (the game's picture and three masks for each of three cameras) and band.json.
For each camera it writes into band_numbers.json:
  mmPerPx          at the neck's range (2 * range * tan(fov / 2) / height)
  inner            the body's faces that look toward the neck's axis and are seen: pixels; the greatest run down
                   one column, in mm; of those, the pixels darker in the game's picture than the middle
                   (median) of the collar's outside, and their greatest run down one column, in mm
                   (the lead's bar B527 (2): no band darker than the collar's outside and wider than 5 mm)
  outside          the collar's outside as seen: pixels, greatest run down one column in mm, and its light in the
                   game's picture (sRGB luminance 0..255: least tenth, middle, greatest tenth) and mean sRGB
  underTheJaw      in the columns where the head stands right over the collar's outside (no more than GAP_PX
                   between them), what lies between: pixels of neither mask, greatest run in mm
Nothing here is a judgement."""
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image

GAP_PX = 40


def runs(mask):
    """Greatest run of True down any one column."""
    best = 0
    h, w = mask.shape
    cur = np.zeros(w, dtype=int)
    for y in range(h):
        cur = np.where(mask[y], cur + 1, 0)
        best = max(best, int(cur.max()))
    return best


def lum(rgb):
    return 0.2126 * rgb[..., 0] + 0.7152 * rgb[..., 1] + 0.0722 * rgb[..., 2]


def read(folder: Path):
    facts = json.loads((folder / "band.json").read_text())
    man = facts["man"]
    h = facts["size"]["height"]
    out = {"folder": str(folder), "tier": facts["tier"], "man": man, "frame": facts["frame"], "zone": facts["zone"], "bodyTriangles": facts["counts"], "views": {}}
    for view in ("front", "left", "right"):
        cam = facts["cameras"][f"{man}_{view}_x3"]
        mm = 2 * cam["rangeM"] * math.tan(math.radians(cam["fovDegrees"]) / 2) / h * 1000
        pic = np.asarray(Image.open(folder / f"{man}_{view}_x3.png").convert("RGB")).astype(float)
        m = {k: np.asarray(Image.open(folder / f"{man}_{view}_{k}.png").convert("L")) > 128 for k in ("inner", "outside", "head")}
        L = lum(pic)
        o = m["outside"]
        row = {"mmPerPx": round(mm, 3)}
        if o.sum() > 0:
            lo = L[o]
            mid = float(np.median(lo))
            row["outside"] = {"px": int(o.sum()), "greatestRunMm": round(runs(o) * mm, 1), "lightLeastTenth": round(float(np.percentile(lo, 10)), 1), "lightMiddle": round(mid, 1), "lightGreatestTenth": round(float(np.percentile(lo, 90)), 1), "meanSrgb": [round(float(x), 1) for x in pic[o].mean(axis=0)]}
        else:
            mid = 0.0
            row["outside"] = {"px": 0}
        i = m["inner"]
        dark = i & (L < mid)
        row["inner"] = {"px": int(i.sum()), "greatestRunMm": round(runs(i) * mm, 1), "darkerThanTheOutsidesMiddlePx": int(dark.sum()), "darkerGreatestRunMm": round(runs(dark) * mm, 1), "lightMiddle": round(float(np.median(L[i])), 1) if i.sum() else None}
        # between the head and the collar's outside, column by column
        hd = m["head"]
        between = np.zeros_like(hd)
        for x in range(hd.shape[1]):
            ys_o = np.flatnonzero(o[:, x])
            ys_h = np.flatnonzero(hd[:, x])
            if len(ys_o) == 0 or len(ys_h) == 0:
                continue
            top = ys_o.min()
            above = ys_h[ys_h < top]
            if len(above) == 0:
                continue
            bottom = above.max()
            if 0 < top - bottom - 1 <= GAP_PX:
                between[bottom + 1:top, x] = True
        between &= ~hd & ~o
        row["underTheJaw"] = {"px": int(between.sum()), "greatestRunMm": round(runs(between) * mm, 1), "ofItInnerPx": int((between & i).sum()), "lightMiddle": round(float(np.median(L[between])), 1) if between.sum() else None, "meanSrgb": [round(float(x), 1) for x in pic[between].mean(axis=0)] if between.sum() else None}
        out["views"][view] = row
    (folder / "band_numbers.json").write_text(json.dumps(out, indent=1) + "\n")
    return out


for arg in sys.argv[1:]:
    r = read(Path(arg))
    print(f"{r['folder']}  tier {r['tier']}  {r['man']}")
    for view, row in r["views"].items():
        print(f"  {view:5s} {row['mmPerPx']} mm/px  inner {json.dumps(row['inner'])}")
        print(f"        outside {json.dumps(row['outside'])}")
        print(f"        underTheJaw {json.dumps(row['underTheJaw'])}")
