"""Beside reach_read.py, which stays as it is (ruling B1307, 2): for each piece that reach_read.py counts as ending
in the air, how far it lies from the nearest piece that reaches an edge, and what stands between them.

  python3 pipeline/look/bench/hands_tools/reach_gap.py <folder of <name>.jpg written by reach_read.py>

Same band and rows as the reader. For each air piece: `gapPx`, the least distance in pixels from one of its pixels
to a pixel of a piece that reaches an edge; and along the straight run between those two pixels, the mean R, G, B
of the pixels outside the band (`betweenRgb`) and how many of them have B >= R and B >= G (`betweenBlueOrGrey`).
A small gap over blue pixels is one sleeve whose middle falls out of the band; a large one is a piece by itself.
Then the piece is read again under a wider band (B - R >= 6 and B >= G, rows 380 down): `widerBandPieceReachesAnEdge`
says whether the piece it lies in there holds a pixel on the bottom 40 rows or the side 40 columns.
Writes <folder>/sleeve_gap.json and prints one line an air piece.
"""
import json
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

src = sys.argv[1]
res = {}
for f in sorted(os.listdir(src)):
    if not f.endswith(".jpg") or f.startswith("sheet"):
        continue
    c = np.asarray(Image.open(f"{src}/{f}").convert("RGB")).astype(int)
    h, w = c.shape[:2]
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    m = (b - r >= 18) & (b - g >= 8) & (g - r >= 5)
    m[:380] = False
    lab, n = ndimage.label(m, structure=np.ones((3, 3)))
    wide = (b - r >= 6) & (b >= g)
    wide[:380] = False
    wide_lab, _ = ndimage.label(wide, structure=np.ones((3, 3)))
    edge = np.zeros_like(m)
    air = []
    for i, sl in enumerate(ndimage.find_objects(lab), 1):
        k = lab == i
        if k[sl].sum() < 300:
            continue
        ys, xs = np.nonzero(k)
        if (ys >= h - 40).any() or (xs < 40).any() or (xs >= w - 40).any():
            edge |= k
        else:
            air.append((i, k))
    rows = []
    if edge.any():
        d, idx = ndimage.distance_transform_edt(~edge, return_indices=True)
        for i, k in air:
            ys, xs = np.nonzero(k)
            j = int(np.argmin(d[ys, xs]))
            y0, x0 = int(ys[j]), int(xs[j])
            y1, x1 = int(idx[0][y0, x0]), int(idx[1][y0, x0])
            steps = max(abs(y1 - y0), abs(x1 - x0), 1)
            line = [(round(y0 + (y1 - y0) * t / steps), round(x0 + (x1 - x0) * t / steps)) for t in range(steps + 1)]
            between = [c[y, x] for y, x in line if not m[y, x]]
            row = {"pixels": int(k.sum()), "box": [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())], "gapPx": round(float(d[y0, x0]), 1), "from": [x0, y0], "to": [x1, y1]}
            if between:
                a = np.array(between)
                row["betweenRgb"] = [round(float(v), 1) for v in a.mean(axis=0)]
                row["betweenBlueOrGrey"] = f"{int(((a[:, 2] >= a[:, 0]) & (a[:, 2] >= a[:, 1])).sum())} of {len(between)}"
            # the same piece under a wider band (B - R >= 6 and B >= G: the sleeve's blue in the dark too)
            wl = wide_lab[y0, x0]
            wys, wxs = np.nonzero(wide_lab == wl)
            row["widerBandPieceReachesAnEdge"] = bool((wys >= h - 40).any() or (wxs < 40).any() or (wxs >= w - 40).any())
            row["widerBandPiecePixels"] = int(len(wys))
            rows.append(row)
            print(f"{f}: air piece {row['pixels']} px box {row['box']}: gap {row['gapPx']} px to a piece that reaches an edge; between them {row.get('betweenRgb')} blue or grey {row.get('betweenBlueOrGrey')}; under the wider band its piece has {row['widerBandPiecePixels']} px and reaches an edge: {row['widerBandPieceReachesAnEdge']}")
    res[f] = rows
json.dump(res, open(f"{src}/sleeve_gap.json", "w"), indent=1)
