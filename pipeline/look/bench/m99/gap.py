#!/usr/bin/env python3
"""The brow gap's value in each try's still (M99 point 3, ask 1).
  python3 gap.py TRIALS.json RUN_DIR [RUN_DIR ...] > gap.json
The brow gap's box: 40 by 40 pixels of the 1280 by 1280 close still at Sal's place, its middle on the upright line
half way between the two eyes' boxes and 57 pixels (12.8 mm) above their middle line: 9 by 9 mm between the brows.
Value: the mean luma (0.2126 R + 0.7152 G + 0.0722 B) of the box's 8-bit pixels, and its darkest row's mean.
Also read: the band (280 by 20 pixels, 62 by 4.5 mm, across the same middle: from brow to brow), the two boxes
under the brow (the bench's own), and how many pixels of the region between the brows (320 by 120 pixels about the
gap's middle) differ from the run's first try by more than 2 of 255 in any channel.
  --main STILL   one more row: a still of main at the same camera (no try), read in the same boxes."""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image

def luma(a):
    return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]

def read(run, name, first=None, still=None):
    still = Path(still) if still else Path(run) / f"{name}.on.sal.png"
    j = json.loads(Path(str(still)[:-4] + ".boxes.json").read_text())
    b = j["boxes"]
    rgb = np.asarray(Image.open(still).convert("RGB")).astype(float)
    l = luma(rgb)
    cx = (b["eye.L"]["x"] + b["eye.L"]["w"] / 2 + b["eye.R"]["x"] + b["eye.R"]["w"] / 2) / 2
    cy = b["eye.L"]["y"] + b["eye.L"]["h"] / 2 - 57
    x, y = int(round(cx - 20)), int(round(cy - 20))
    g = l[y:y + 40, x:x + 40]
    box = lambda k: round(float(l[b[k]["y"]:b[k]["y"] + b[k]["h"], b[k]["x"]:b[k]["x"] + b[k]["w"]].mean()), 2)
    passes = (j.get("drawn") or {}).get("passes") or {}
    bx, by = int(round(cx - 140)), int(round(cy - 10))
    rx, ry = int(round(cx - 160)), int(round(cy - 60))
    region = rgb[ry:ry + 120, rx:rx + 320]
    differ = None if first is None else int((np.abs(region - first).max(axis=2) > 2).sum())
    return {"still": str(still), "gapBox": [x, y, 40, 40], "bandBox": [bx, by, 280, 20], "region": [rx, ry, 320, 120], "_region": region,
            "band": round(float(l[by:by + 20, bx:bx + 280].mean()), 2), "differ": differ, "gap": round(float(g.mean()), 2), "gapDarkestRow": round(float(g.mean(axis=1).min()), 2),
            "underBrowPictureLeft": box("underBrow.R"), "underBrowPictureRight": box("underBrow.L"),
            "tried": {k: (j.get("tried") or {}).get(k) for k in ("noCast", "noShadow", "noCastBoxes", "wide")},
            "passes": {k: [v["draws"], v["triangles"]] for k, v in passes.items()}}

args = sys.argv[1:]
main = None
if "--main" in args:
    i = args.index("--main")
    main = args[i + 1]
    del args[i:i + 2]
trials = json.loads(Path(args[0]).read_text())
out = {}
for run in args[1:]:
    rows = {}
    first = None
    for t in trials:
        if (Path(run) / f"{t['name']}.on.sal.png").exists():
            r = read(run, t["name"], first)
            if first is None:
                first = r["_region"]
                r["differ"] = 0
            rows[t["name"]] = {"say": t.get("say", t["name"]), **r}
    if main and rows:
        rows["main"] = {"say": "main, the same camera and head (no try)", **read(run, "main", first, still=main)}
    for r in rows.values():
        del r["_region"]
    out[run] = rows
print(json.dumps(out, indent=1))
