#!/usr/bin/env python3
"""
How wide is the strip that is neither cloth nor skin where a hand meets its cuff, in a picture.

  python3 pipeline/look/bench/hands_tools/band_measure.py <picture.png> --from x,y --to x,y [--lines 9] [--apart 12]

--from is a point on the cuff's cloth, --to a point on the hand's skin, in the picture's own pixels; the line between
them crosses the cuff's rim squarely. The same rule for a copy of an approved picture and for a frame of the build.
Along the line and along --lines lines beside it (--apart pixels apart, along the rim), one sample a pixel:
  cloth : blue is not under red;
  skin  : red is over blue by 30 of 255 or more, and red is at least 0.6 of the median red of the line's last 15
          samples (the skin's end), so a dark red strap is not taken for skin;
  other : the rest (a dark red or brown or black that is neither).
The strip on a line is the run of samples from the last cloth sample before the first skin sample to that skin
sample, less the two ends. It prints each line's strip in pixels, the median, the most, and the strip's median colour.
"""
import sys, json, argparse
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument("picture"); ap.add_argument("--from", dest="a", required=True); ap.add_argument("--to", dest="b", required=True)
ap.add_argument("--lines", type=int, default=9); ap.add_argument("--apart", type=float, default=12)
g = ap.parse_args()
im = np.asarray(Image.open(g.picture).convert("RGB")).astype(int)
a = np.array([float(v) for v in g.a.split(",")]); b = np.array([float(v) for v in g.b.split(",")])
d = b - a; n = int(round(np.hypot(*d))); u = d / np.hypot(*d); side = np.array([-u[1], u[0]])
strips, colours = [], []
for k in range(g.lines):
    off = (k - (g.lines - 1) / 2) * g.apart
    kinds, px = [], []
    for i in range(n + 1):
        p = a + u * i + side * off
        px.append(tuple(int(v) for v in im[int(round(p[1])), int(round(p[0]))]))
    ref = float(np.median([c[0] for c in px[-15:]]))
    for r, gg, bl in px:
        kinds.append("c" if bl >= r else ("s" if (r - bl >= 30 and r >= 0.6 * ref) else "o"))
    if "s" not in kinds or "c" not in kinds[: kinds.index("s")]:
        strips.append(None); continue
    first_skin = kinds.index("s"); last_cloth = max(i for i in range(first_skin) if kinds[i] == "c")
    strips.append(first_skin - last_cloth - 1); colours += px[last_cloth + 1 : first_skin]
have = [s for s in strips if s is not None]
print(json.dumps({"picture": g.picture, "from": a.tolist(), "to": b.tolist(), "line px": n, "lines": g.lines, "apart px": g.apart, "strip px on each line": strips,
                  "median px": float(np.median(have)) if have else None, "most px": max(have) if have else None,
                  "strip median rgb": [int(np.median([c[i] for c in colours])) for i in range(3)] if colours else None}))
