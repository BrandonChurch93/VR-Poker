#!/usr/bin/env python3
"""
How strongly a cloth's weave reads, in a box of a picture or on a sheet: the standard deviation of the luma's fine
part over the median of its smooth part. The smooth part is the luma under a Gaussian blur whose sigma is 0.03 of the
sleeve's width in that picture's pixels; the fine part is what the blur takes away. A border of three sigmas is left
out, so no edge is read. The coarse part (the smooth part less a blur four times as wide) is printed beside it.

  python3 pipeline/look/bench/hands_tools/weave_measure.py "<picture>|<name>|<x0,y0,x1,y1>|<sleeve's width in pixels>" ...

The box is in shares of the picture's width and height. For a sheet that wraps the sleeve once, the width is the
sheet's width over pi. tests/hands.denim-weave.test.ts reads the hands' denim sheets by the same sums.

Boxes used (approved pictures are read from a copy in /tmp only):
  H5 right sleeve 0.86,0.84,0.99,0.96 width 375; H3 first sleeve 0.085,0.78,0.165,0.97 width 330;
  H3 third sleeve 0.45,0.78,0.53,0.97 width 330; H4 second sleeve 0.305,0.74,0.395,0.97 width 330.
  A 2720x1530 still from the eyes at rest: left sleeve 0.331,0.941,0.382,0.997 and right 0.625,0.948,0.676,0.997, width 230.
"""
import json
import sys

import numpy as np
from PIL import Image


def blur(a, sigma):
    r = int(np.ceil(3 * sigma))
    x = np.arange(-r, r + 1)
    k = np.exp(-0.5 * (x / sigma) ** 2)
    k /= k.sum()
    p = np.pad(a, ((r, r), (r, r)), mode="edge")
    p = np.apply_along_axis(lambda row: np.convolve(row, k, mode="valid"), 1, p)
    return np.apply_along_axis(lambda col: np.convolve(col, k, mode="valid"), 0, p)


def weave(rgb, width):
    c = rgb.astype(float)
    luma = 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]
    sigma = 0.03 * width
    smooth = blur(luma, sigma)
    wide = blur(luma, sigma * 4)
    k = int(np.ceil(3 * sigma))
    fine = (luma - smooth)[k:-k, k:-k]
    coarse = (smooth - wide)[k:-k, k:-k]
    mid = float(np.median(smooth[k:-k, k:-k]))
    return {
        "sigma": round(sigma, 2),
        "median": [int(v) for v in np.median(c.reshape(-1, 3), 0)],
        "lumaMedian": round(mid, 1),
        "fine": round(float(np.std(fine)) / mid, 3),
        "coarse": round(float(np.std(coarse)) / mid, 3),
    }


if __name__ == "__main__":
    for a in sys.argv[1:]:
        path, name, box, width = a.split("|")
        if "references/approved" in path:
            raise SystemExit("an approved picture is read from a copy in /tmp only")
        box = [float(v) for v in box.split(",")]
        im = Image.open(path).convert("RGB")
        w, h = im.size
        im = im.crop(tuple(int(v) for v in (box[0] * w, box[1] * h, box[2] * w, box[3] * h)))
        print(name, json.dumps(weave(np.asarray(im), float(width))))
